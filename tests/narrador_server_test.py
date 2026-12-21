"""Unit tests of the narrator server's guardrails, with a fake voice engine (no model needed).

Run:  python3 -m unittest discover -s tests -p 'narrador_*_test.py'
"""
import http.client
import os
import sys
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.parse import quote

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'server', 'narrador'))
import narrador  # noqa: E402


class FakeEngine:
    def __init__(self):
        self.calls = 0

    def create(self, text, voice, speed, lang):
        self.calls += 1
        return [0.0] * 10, 24000


class FakeSynth(narrador.Synth):
    @staticmethod
    def encode(audio, sr):
        return b'ID3fake-mp3'


class Server:
    def __init__(self, rate=30, burst=3, site=(1000, 1000), slots=8, static=None):
        self.tmp = tempfile.TemporaryDirectory()
        self.engine = FakeEngine()
        self.synth = FakeSynth(None, None, self.tmp.name, 1, 8, engine=self.engine)
        self.slots = threading.BoundedSemaphore(slots)
        handler = narrador.make_handler(self.synth, static, narrador.Limiter(rate, burst), narrador.Limiter(*site), self.slots)
        self.httpd = ThreadingHTTPServer(('127.0.0.1', 0), handler)
        self.httpd.daemon_threads = True
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()

    def get(self, path, method='GET', headers=None):
        c = http.client.HTTPConnection('127.0.0.1', self.httpd.server_address[1], timeout=5)
        c.request(method, path, headers=headers or {})
        r = c.getresponse()
        body = r.read()
        c.close()
        return r, body

    def close(self):
        self.httpd.shutdown()
        self.httpd.server_close()
        self.tmp.cleanup()


def say(text, voice='pf_dora'):
    return f'/tts/say?v={voice}&s=1&t={quote(text)}'


class GuardrailTests(unittest.TestCase):
    def setUp(self):
        self.s = Server()

    def tearDown(self):
        self.s.close()

    def test_renders_and_caches(self):
        r, body = self.s.get(say('Olá, Rael!'))
        self.assertEqual(r.status, 200)
        self.assertEqual(r.getheader('Content-Type'), 'audio/mpeg')
        self.assertEqual(body, b'ID3fake-mp3')
        self.s.get(say('Olá, Rael!'))
        self.assertEqual(self.s.engine.calls, 1, 'second request served from the cache')

    def test_refuses_bad_input(self):
        self.assertEqual(self.s.get(say('oi', voice='../../etc'))[0].status, 400)
        self.assertEqual(self.s.get(say('a' * 301))[0].status, 400)
        self.assertEqual(self.s.get(say('\x00\x01 \u202e '))[0].status, 400, 'only control characters = empty')
        self.assertEqual(self.s.get('/tts/say?v=pf_dora&t=' + 'a' * 3000)[0].status, 414)

    def test_control_characters_are_removed(self):
        self.assertEqual(narrador.clean('Oi\x07\u202e Rael\n\n!'), 'Oi Rael !')

    def test_unknown_paths_and_no_listing(self):
        self.assertEqual(self.s.get('/')[0].status, 404)
        self.assertEqual(self.s.get('/narrador.py')[0].status, 404)
        r, body = self.s.get('/tts/health', method='HEAD')
        self.assertEqual((r.status, body), (200, b''))
        r, _ = self.s.get('/narrador.py', method='HEAD')
        self.assertEqual(r.status, 404, 'HEAD must not reveal files')

    def test_head_never_renders(self):
        r, _ = self.s.get(say('nunca dito'), method='HEAD')
        self.assertEqual(r.status, 404)
        self.assertEqual(self.s.engine.calls, 0)

    def test_headers_hide_versions(self):
        r, _ = self.s.get('/tts/health')
        self.assertEqual(r.getheader('Server'), 'narrador')
        self.assertEqual(r.getheader('X-Content-Type-Options'), 'nosniff')

    def test_per_visitor_limit_and_ipv6_grouping(self):
        a = {'X-Forwarded-For': '2001:db8:1:2::1'}
        b = {'X-Forwarded-For': '2001:db8:1:2::ffff'}  # same /64 = same visitor
        codes = [self.s.get(say(f'frase {i}'), headers=a if i % 2 else b)[0].status for i in range(5)]
        self.assertEqual(codes[:3], [200, 200, 200])
        self.assertEqual(codes[3:], [429, 429])
        r, _ = self.s.get(say('outra pessoa'), headers={'X-Forwarded-For': '203.0.113.9'})
        self.assertEqual(r.status, 200)
        self.assertEqual(r.getheader('Retry-After'), None)

    def test_cache_hits_are_not_limited(self):
        for _ in range(6):
            self.assertEqual(self.s.get(say('mesma frase'))[0].status, 200)

    def test_visitor_key(self):
        self.assertEqual(narrador.visitor_key('2001:db8::1'), '2001:db8::/64')
        self.assertEqual(narrador.visitor_key('::ffff:198.51.100.7'), '198.51.100.7')
        self.assertEqual(narrador.visitor_key('198.51.100.7'), '198.51.100.7')


class SiteWideTests(unittest.TestCase):
    def test_global_limit(self):
        s = Server(rate=1000, burst=100, site=(60, 2))
        try:
            codes = [s.get(say(f'x{i}'), headers={'X-Forwarded-For': f'198.51.100.{i}'})[0].status for i in range(4)]
            self.assertEqual(codes, [200, 200, 503, 503])
        finally:
            s.close()

    def test_too_many_clients_get_503(self):
        s = Server()
        try:
            for _ in range(8):
                s.slots.acquire()
            r, _ = s.get('/tts/health')
            self.assertEqual(r.status, 503)
            for _ in range(8):
                s.slots.release()
            self.assertEqual(s.get('/tts/health')[0].status, 200)
        finally:
            s.close()



class FakeAzureReply:
    def __init__(self, data):
        self.data = data

    def read(self, n=-1):
        return self.data

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False


class AzureTests(unittest.TestCase):
    def make(self, budget=1000, reply=b'ID3azure'):
        self.sent = []

        def opener(req, timeout):
            self.sent.append(req)
            return FakeAzureReply(reply)
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        az = narrador.AzureTTS('k3y', 'brazilsouth', budget, os.path.join(tmp.name, 'use.json'), opener)
        synth = FakeSynth(None, None, tmp.name, 1, 8, engine=FakeEngine(), azure=az)
        return az, synth

    def test_offered_only_with_a_key(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.assertNotIn('az_antonio', FakeSynth(None, None, tmp.name, 1, 8, engine=FakeEngine()).voices())
        self.assertIn('az_antonio', self.make()[1].voices())

    def test_renders_once_with_escaped_ssml(self):
        az, synth = self.make()
        self.assertEqual(synth.render('az_antonio', 1.0, 'Tom & <Jerry>'), b'ID3azure')
        self.assertEqual(synth.render('az_antonio', 1.0, 'Tom & <Jerry>'), b'ID3azure')
        self.assertEqual(len(self.sent), 1)
        req = self.sent[0]
        self.assertEqual(req.full_url, 'https://brazilsouth.tts.speech.microsoft.com/cognitiveservices/v1')
        body = req.data.decode()
        self.assertIn("pt-BR-AntonioNeural", body)
        self.assertIn('Tom &amp; &lt;Jerry&gt;', body)
        self.assertIn("rate='+14%'", body)
        self.assertEqual(az.used(), len('Tom & <Jerry>'))

    def test_monthly_budget(self):
        az, synth = self.make(budget=10)
        synth.render('az_antonio', 1.0, 'abcdefgh')
        with self.assertRaises(narrador.Busy):
            synth.render('az_antonio', 1.0, 'mais texto')
        self.assertEqual(len(self.sent), 1)

    def test_no_audio_is_an_error(self):
        _, synth = self.make(reply=b'<html>error</html>')
        with self.assertRaises(RuntimeError):
            synth.render('az_antonio', 1.0, 'oi')

    def test_bad_region(self):
        with self.assertRaises(ValueError):
            narrador.AzureTTS('k', 'evil.com/x', 10, '/tmp/x.json')


if __name__ == '__main__':
    unittest.main()
