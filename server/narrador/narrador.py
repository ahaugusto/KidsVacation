#!/usr/bin/env python3
"""Narrador: a tiny text-to-speech service for the games (Kokoro-82M via kokoro-onnx).

GET /say?v=pf_dora&s=1&t=Olá → audio/mpeg (one sentence, cached on disk forever)
GET /health                  → {"ok": true, "voices": [...]}

The browser narrator (site/shared/audio/narrator.js) calls it under /tts/ and falls back
to the browser's own voice when it is slow or down. Audio is deterministic, so every
answer is cached by (voice, speed, text) and served with an immutable Cache-Control.

Run:  python3 narrador.py --model kokoro-v1.0.int8.onnx --voices voices-v1.0.bin
Dev:  add --static ../../site to also serve the games at http://127.0.0.1:8765/

Protections (the service is public behind the web server):
- texts over MAX_CHARS are refused, only the listed voices and speeds 0.5-1.6 are accepted;
- cache hits are free, but NEW renders are limited per visitor (token bucket, --rate per minute)
  and at most --queue renders may wait at once (429 / 503 otherwise; the games then use the
  browser voice);
- the disk cache is capped (--cache-mb); the least recently used files are removed first;
- a site-wide cap (--global-rate) stops many visitors (or many addresses of one visitor:
  IPv6 addresses are grouped by /64) from keeping the CPU busy together;
- at most --max-clients requests are handled at once and idle sockets are closed after a
  few seconds, so slow or flooding clients cannot pile up threads;
- only GET/HEAD on /say and /health exist; the response never names the Python version.

Optional Microsoft neural voices (Antonio, Francisca, Andrew, Ava) through the OFFICIAL Azure AI
Speech API: set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION (e.g. in /etc/narrador.env). They are
cached like the Kokoro voices, so each sentence is paid for once; a monthly character budget
(NARRADOR_AZURE_CHARS, default 450000, under the free tier's 500000) is never exceeded: past it,
or when Azure fails, the request gets 503 and the game uses another voice.
"""
import argparse
import hashlib
import io
import ipaddress
import json
import mimetypes
import os
import re
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse
from urllib.request import Request, urlopen
from xml.sax.saxutils import escape


# Voices offered to the games. Prefix: p = Brazilian Portuguese, a = US English, b = UK English.
VOICES = ['pf_dora', 'pm_alex', 'pm_santa', 'af_heart', 'af_bella', 'af_nicole', 'am_michael', 'am_puck', 'bf_emma', 'bm_george']
LANGS = {'p': 'pt-br', 'a': 'en-us', 'b': 'en-gb'}
# Azure neural voices: id -> (locale, Azure name). Offered only when a key is configured.
AZURE_VOICES = {'az_antonio': ('pt-BR', 'pt-BR-AntonioNeural'), 'az_francisca': ('pt-BR', 'pt-BR-FranciscaNeural'),
                'az_andrew': ('en-US', 'en-US-AndrewNeural'), 'az_ava': ('en-US', 'en-US-AvaNeural')}
MAX_CHARS = 300
MAX_QUERY = 2048  # a 300-character sentence, percent-encoded, fits easily
EMOJI = re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D]')
CONTROL = re.compile('[\x00-\x1f\x7f-\x9f\u200b-\u200f\u202a-\u202e\u2066-\u2069]')


def clean(text):
    """Drops emoji, control and bidi characters and squeezes spaces."""
    return re.sub(r'\s+', ' ', CONTROL.sub(' ', EMOJI.sub('', text))).strip()


def visitor_key(addr):
    """Rate-limit key: the IPv4 address, or the /64 network of an IPv6 address
    (one home or phone usually owns a whole /64 and could rotate inside it)."""
    try:
        ip = ipaddress.ip_address(addr)
    except ValueError:
        return addr or '?'
    if ip.version == 6 and ip.ipv4_mapped:
        return str(ip.ipv4_mapped)
    if ip.version == 6:
        return str(ipaddress.ip_network(f'{ip}/64', strict=False))
    return str(ip)


class Limiter:
    """Token bucket per client: `per_min` new renders a minute, bursts up to `burst`."""

    def __init__(self, per_min, burst):
        self.rate, self.burst, self.buckets, self.lock = per_min / 60.0, burst, {}, threading.Lock()

    def allow(self, who, now=None):
        now = time.monotonic() if now is None else now
        with self.lock:
            if len(self.buckets) > 5000:  # forget idle visitors
                self.buckets = {k: v for k, v in self.buckets.items() if now - v[1] < 600}
            tokens, last = self.buckets.get(who, (self.burst, now))
            tokens = min(self.burst, tokens + (now - last) * self.rate)
            ok = tokens >= 1
            self.buckets[who] = (tokens - 1 if ok else tokens, now)
            return ok


class Busy(Exception):
    pass


class AzureTTS:
    """Official Azure AI Speech REST API with a monthly character budget kept on disk."""

    def __init__(self, key, region, budget, state, opener=urlopen):
        if not re.fullmatch(r'[a-z0-9]+', region or ''):
            raise ValueError('bad Azure region')
        self.key, self.budget, self.state, self.opener = key, budget, state, opener
        self.url = f'https://{region}.tts.speech.microsoft.com/cognitiveservices/v1'
        self.lock = threading.Lock()
        self.slots = threading.BoundedSemaphore(2)  # requests to Azure at the same time

    def used(self):
        """Characters already spent this month."""
        try:
            with open(self.state) as f:
                st = json.load(f)
            return st['chars'] if st.get('month') == time.strftime('%Y-%m') else 0
        except (OSError, ValueError, KeyError):
            return 0

    def spend(self, n):
        with self.lock:
            used = self.used()
            if used + n > self.budget:
                raise Busy()  # out of free characters this month
            tmp = self.state + '.tmp'
            with open(tmp, 'w') as f:
                json.dump({'month': time.strftime('%Y-%m'), 'chars': used + n}, f)
            os.replace(tmp, self.state)

    @staticmethod
    def ssml(text, voice, speed):
        locale, name = AZURE_VOICES[voice]
        rate = round((speed * 1.14 - 1) * 100)  # +14% and +10 Hz: the lively style of the project video
        return (f"<speak version='1.0' xml:lang='{locale}'><voice name='{name}'>"
                f"<prosody rate='{rate:+d}%' pitch='+10Hz'>{escape(text)}</prosody></voice></speak>")

    def create(self, text, voice, speed):
        body = self.ssml(text, voice, speed).encode()
        self.spend(len(text))
        req = Request(self.url, data=body, method='POST', headers={
            'Ocp-Apim-Subscription-Key': self.key, 'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'narrador'})
        with self.slots, self.opener(req, timeout=10) as r:
            data = r.read(2_000_000)
        if not data.startswith((b'ID3', b'\xff')):
            raise RuntimeError('Azure answered with no audio')
        return data


def speed_of(raw):
    try:
        s = float(raw)
    except (TypeError, ValueError):
        s = 1.0
    return round(min(1.6, max(0.5, s)) * 20) / 20  # steps of 0.05 keep the cache small


class Synth:
    def __init__(self, model, voices, cache, cache_mb=500, queue=8, engine=None, azure=None):
        if engine is None:
            from kokoro_onnx import Kokoro  # heavy: imported only when really serving
            engine = Kokoro(model, voices)
        self.kokoro, self.azure = engine, azure
        self.cache, self.cap, self.queue, self.waiting = cache, cache_mb * 1024 * 1024, queue, 0
        os.makedirs(cache, exist_ok=True)
        self.size = sum(os.path.getsize(f) for f in self.files())
        self.prune()
        self.lock = threading.Lock()          # one inference at a time: the CPU is the limit
        self.pending = {}                      # key -> Event, so equal requests wait for one render
        self.plock = threading.Lock()

    def voices(self):
        return VOICES + (list(AZURE_VOICES) if self.azure else [])

    def files(self):
        for d, _, names in os.walk(self.cache):
            for n in names:
                if n.endswith('.mp3'):
                    yield os.path.join(d, n)

    def prune(self):
        """Keeps the cache under its cap, dropping the least recently used clips (down to 90%)."""
        if self.size <= self.cap:
            return
        old = sorted((os.stat(f).st_mtime, f) for f in self.files())
        for _, f in old:
            if self.size <= self.cap * 0.9:
                break
            try:
                n = os.path.getsize(f)
                os.remove(f)
                self.size -= n
            except OSError:
                pass

    @staticmethod
    def encode(audio, sr):
        import soundfile as sf
        buf = io.BytesIO()
        sf.write(buf, audio, sr, format='MP3')
        return buf.getvalue()

    @staticmethod
    def read(path):
        try:
            with open(path, 'rb') as f:
                data = f.read()
            os.utime(path)  # mark as recently used
            return data
        except OSError:
            return None

    def cached(self, voice, speed, text):
        """The clip's MP3 bytes if it was rendered before, else None."""
        return self.read(self.path(voice, speed, text))

    def path(self, voice, speed, text):
        key = hashlib.sha1(f'{voice}|{speed}|{text}'.encode()).hexdigest()
        return os.path.join(self.cache, key[:2], key + '.mp3')

    def render(self, voice, speed, text):
        """Renders (or waits for an equal render) and returns MP3 bytes; None if busy."""
        out = self.path(voice, speed, text)
        data = self.read(out)
        if data:
            return data
        with self.plock:
            ev = self.pending.get(out)
            owner = ev is None
            if owner:
                ev = self.pending[out] = threading.Event()
        if not owner:
            ev.wait(60)
            return self.read(out)
        try:
            with self.plock:
                if self.waiting >= self.queue:
                    raise Busy()
                self.waiting += 1
            try:
                if voice in AZURE_VOICES:
                    data = self.azure.create(text, voice, speed)
                else:
                    with self.lock:
                        audio, sr = self.kokoro.create(text, voice=voice, speed=speed, lang=LANGS[voice[0]])
                    data = self.encode(audio, sr)
            finally:
                with self.plock:
                    self.waiting -= 1
            os.makedirs(os.path.dirname(out), exist_ok=True)
            tmp = out + '.tmp'
            with open(tmp, 'wb') as f:
                f.write(data)
            os.replace(tmp, out)
            with self.plock:
                self.size += len(data)
                self.prune()
            return data
        finally:
            with self.plock:
                self.pending.pop(out, None)
            ev.set()


def make_handler(synth, static, limiter, site_limiter=None, slots=None):
    slots = slots or threading.BoundedSemaphore(64)

    class Handler(SimpleHTTPRequestHandler):
        def version_string(self):
            return 'narrador'  # no Python version in the Server header

        timeout = 15  # seconds an idle or slow socket may hold a thread

        def __init__(self, *a, **kw):
            super().__init__(*a, directory=static or os.getcwd(), **kw)

        def log_message(self, fmt, *args):
            pass

        def end_headers(self):
            self.send_header('X-Content-Type-Options', 'nosniff')
            super().end_headers()

        def send_json(self, code, obj, head=False):
            body = json.dumps(obj).encode()
            self.send_response(code)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('Content-Length', str(len(body)))
            if code in (429, 503):
                self.send_header('Retry-After', '5')
            self.end_headers()
            if not head:
                self.wfile.write(body)

        def client(self):
            # Behind the web server the last X-Forwarded-For entry is the visitor it saw.
            fwd = self.headers.get('X-Forwarded-For', '')
            ip = fwd.split(',')[-1].strip() if fwd and self.client_address[0] in ('127.0.0.1', '::1') else self.client_address[0]
            return visitor_key(ip)

        def handle_one_request(self):
            # Bounded work: past --max-clients requests in flight, answer 503 at once.
            if not slots.acquire(blocking=False):
                try:
                    self.raw_requestline = self.rfile.readline(65537)
                    if self.raw_requestline and self.parse_request():
                        self.send_json(503, {'ok': False, 'error': 'busy'})
                except OSError:
                    pass
                self.close_connection = True
                return
            try:
                super().handle_one_request()
            finally:
                slots.release()

        def do_HEAD(self):
            return self.do_GET(head=True)

        def do_GET(self, head=False):
            url = urlparse(self.path)
            if len(url.query) > MAX_QUERY:
                return self.send_json(414, {'ok': False, 'error': 'too long'}, head)
            route = url.path[4:] if url.path.startswith('/tts/') else url.path
            if route == '/health':
                return self.send_json(200, {'ok': True, 'voices': synth.voices()}, head)
            if route == '/say':
                q = parse_qs(url.query, max_num_fields=8)
                voice, text = q.get('v', [''])[0], clean(q.get('t', [''])[0])
                if voice not in synth.voices() or not text or len(text) > MAX_CHARS:
                    return self.send_json(400, {'ok': False, 'error': 'bad voice or text'}, head)
                speed = speed_of(q.get('s', ['1'])[0])
                body = synth.cached(voice, speed, text)
                if not body:
                    if head:
                        return self.send_json(404, {'ok': False}, head)
                    if not limiter.allow(self.client()):
                        return self.send_json(429, {'ok': False, 'error': 'too many new texts, wait a little'})
                    if site_limiter and not site_limiter.allow('*'):
                        return self.send_json(503, {'ok': False, 'error': 'busy'})
                    try:
                        body = synth.render(voice, speed, text)
                    except Busy:
                        body = None
                    except Exception:  # noqa: BLE001 - keep serving, never leak details
                        return self.send_json(500, {'ok': False, 'error': 'render failed'})
                if not body:
                    return self.send_json(503, {'ok': False, 'error': 'busy'})
                self.send_response(200)
                self.send_header('Content-Type', 'audio/mpeg')
                self.send_header('Cache-Control', 'public, max-age=31536000, immutable')
                self.send_header('Content-Length', str(len(body)))
                self.end_headers()
                if head:
                    return None
                try:
                    self.wfile.write(body)
                except (BrokenPipeError, ConnectionResetError):
                    pass  # the game moved on and closed the request
                return None
            if static:
                return super().do_HEAD() if head else super().do_GET()
            return self.send_json(404, {'ok': False}, head)

        def list_directory(self, path):  # never list folders, not even in --static mode
            self.send_json(404, {'ok': False})
            return None

    return Handler


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument('--model', default=os.path.join(here, 'kokoro-v1.0.int8.onnx'))
    ap.add_argument('--voices', default=os.path.join(here, 'voices-v1.0.bin'))
    ap.add_argument('--cache', default=os.environ.get('NARRADOR_CACHE', os.path.join(here, 'cache')))
    ap.add_argument('--host', default='127.0.0.1')
    ap.add_argument('--port', type=int, default=8765)
    ap.add_argument('--static', help='also serve this folder (local development)')
    ap.add_argument('--rate', type=int, default=30, help='new renders per minute per visitor')
    ap.add_argument('--burst', type=int, default=20, help='new renders a visitor may ask at once')
    ap.add_argument('--queue', type=int, default=8, help='renders allowed to wait at the same time')
    ap.add_argument('--global-rate', type=int, default=120, help='new renders per minute for the whole site')
    ap.add_argument('--max-clients', type=int, default=64, help='requests handled at the same time')
    ap.add_argument('--cache-mb', type=int, default=int(os.environ.get('NARRADOR_CACHE_MB', 500)))
    a = ap.parse_args()
    if a.static and a.host not in ('127.0.0.1', '::1', 'localhost'):
        ap.error('--static is for local development: keep --host on 127.0.0.1')
    mimetypes.add_type('text/javascript', '.js')
    azure = None
    if os.environ.get('AZURE_SPEECH_KEY'):
        azure = AzureTTS(os.environ['AZURE_SPEECH_KEY'], os.environ.get('AZURE_SPEECH_REGION', ''),
                         int(os.environ.get('NARRADOR_AZURE_CHARS', 450000)), os.path.join(a.cache, 'azure-usage.json'))
    synth = Synth(a.model, a.voices, a.cache, a.cache_mb, a.queue, azure=azure)
    synth.render('pf_dora', 1.0, 'Olá!')  # warm up (loads the model and espeak)
    print(f'narrador on http://{a.host}:{a.port}', flush=True)
    handler = make_handler(synth, a.static and os.path.abspath(a.static), Limiter(a.rate, a.burst),
                           Limiter(a.global_rate, max(a.burst, a.global_rate // 4)), threading.BoundedSemaphore(a.max_clients))
    server = ThreadingHTTPServer((a.host, a.port), handler)
    server.daemon_threads = True
    server.request_queue_size = 32
    server.serve_forever()


if __name__ == '__main__':
    main()
