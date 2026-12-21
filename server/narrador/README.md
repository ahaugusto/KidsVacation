# Narrador (natural voice server)

The games read their texts with [Kokoro-82M](https://github.com/hexgrad/kokoro) (Apache-2.0 weights,
run with [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), int8 model of 92 MB) instead of the
robotic voices most browsers ship. Voices: Dora, Alex, Santa (pt-BR); Heart, Bella, Michael, Emma, Puck (en).

- `GET /tts/say?v=pf_dora&s=1&t=Olá` → MP3 of one sentence. Cached on disk by (voice, speed, text), served
  with `Cache-Control: immutable`, so each sentence is rendered once, ever.
- `GET /tts/health` → `{"ok": true, "voices": [...]}`.
- The browser side is `site/shared/audio/narrator.js`: it splits the text into sentences, fetches them
  in parallel and plays them in order. If the first sentence takes over 1.8 s, or the server is down,
  it reads the text with the browser's Web Speech voice instead (after 3 failures it stops asking).
- About 0.4 s for a short sentence and 2 s for a long one on 4 CPU cores; ~400 MB RAM.

## Microsoft voices (optional)
Antonio and Francisca (pt-BR), Andrew and Ava (en) come from the official
[Azure AI Speech](https://learn.microsoft.com/azure/ai-services/speech-service/) API, whose free tier
covers 500,000 characters a month. Put `AZURE_SPEECH_KEY=...` and `AZURE_SPEECH_REGION=brazilsouth`
in `/etc/narrador.env` (mode 600, owner root) and restart the service: `/health` then lists `az_*`
voices and the games offer them first. Every sentence is cached, so it is paid for only once, and the
service never spends more than `NARRADOR_AZURE_CHARS` (450,000 by default) in a month. The unofficial
Edge "read aloud" endpoint (edge-tts) is deliberately not used: it is not licensed for servers and
breaks without notice.

## Protections
The service is public behind the web server, so: texts over 300 characters, unknown voices and odd
speeds are refused; cache hits are free, but new renders are limited per visitor (30 a minute, bursts
of 20 → HTTP 429) and at most 8 may wait at once (→ 503); the disk cache is capped at 500 MB and the
least recently used clips go first. In every refusal case the game reads the text with the browser voice.
The systemd unit runs it as an unprivileged user with a read-only system and a 900 MB memory cap.

## Run locally
```sh
python3 -m venv venv && venv/bin/pip install -r requirements.txt
# download kokoro-v1.0.int8.onnx and voices-v1.0.bin from the kokoro-onnx "model-files-v1.0" release
venv/bin/python narrador.py --static ../../site     # games + voice at http://127.0.0.1:8765/
BASE=http://127.0.0.1:8765/ node ../../tests/e2e/narrador.e2e.mjs
```

## Install on the server
`sudo ./install.sh` (systemd unit `narrador`, cache in `/var/cache/narrador`), then proxy `/tts/*`
to `127.0.0.1:8765` in the web server (see the comment at the top of `install.sh`).

Licences: Kokoro weights Apache-2.0, kokoro-onnx MIT; the phonemizer it uses (espeak-ng) is GPL-3.0
and runs only on the server.
