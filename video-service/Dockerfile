FROM node:20-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg python3 python3-venv curl ca-certificates \
 && rm -rf /var/lib/apt/lists/*
# Voz de reserva (Piper), em português do Brasil. Licença da voz: CC0.
RUN python3 -m venv /opt/piper && /opt/piper/bin/pip install --no-cache-dir piper-tts==1.9.2
RUN mkdir -p /opt/vozes && cd /opt/vozes \
 && curl -fsSL -o pt_BR-faber-medium.onnx https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx \
 && curl -fsSL -o pt_BR-faber-medium.onnx.json https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx.json
WORKDIR /app
COPY package.json server.js render.js musica.js piper_voz.py ./
COPY fonts ./fonts
ENV PORT=3000 PIPER_PYTHON=/opt/piper/bin/python PIPER_MODELO=/opt/vozes/pt_BR-faber-medium.onnx
EXPOSE 80 3000
USER node
CMD ["node", "server.js"]
