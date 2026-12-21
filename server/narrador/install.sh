#!/bin/sh
# Installs the narrator voice service on a Debian server (run with sudo from this folder).
# Afterwards add to the site block of the Caddyfile, then reload Caddy:
#     handle_path /tts/* {
#         reverse_proxy 127.0.0.1:8765
#     }
set -eu
REL=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
apt-get install -y python3-venv curl
id narrador >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin narrador
install -d -o root -g root /opt/narrador
install -d -o narrador -g narrador /var/cache/narrador
install -m 644 narrador.py requirements.txt /opt/narrador/
[ -d /opt/narrador/venv ] || python3 -m venv /opt/narrador/venv
/opt/narrador/venv/bin/pip install -q -r /opt/narrador/requirements.txt
[ -s /opt/narrador/kokoro-v1.0.int8.onnx ] || curl -fL -o /opt/narrador/kokoro-v1.0.int8.onnx $REL/kokoro-v1.0.int8.onnx
[ -s /opt/narrador/voices-v1.0.bin ] || curl -fL -o /opt/narrador/voices-v1.0.bin $REL/voices-v1.0.bin
install -m 644 narrador.service /etc/systemd/system/narrador.service
systemctl daemon-reload
systemctl enable --now narrador
systemctl restart narrador
for i in $(seq 1 60); do curl -fs http://127.0.0.1:8765/health >/dev/null && break; sleep 1; done
curl -fs http://127.0.0.1:8765/health && echo && echo "narrador OK"
