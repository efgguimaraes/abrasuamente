# Serviço de vídeo da ABRASUAMENTE

Monta os Reels (720x1280, H.264 + AAC) que o fluxo do n8n entrega no Telegram:
fundo escuro em movimento, legenda palavra por palavra no ritmo da fala, narração e trilha instrumental.

- A narração principal vem pronta do n8n (voz do Gemini, grátis). Se ela não vier, entra a voz de reserva Piper (pt_BR faber, CC0), que roda aqui mesmo. Este serviço não guarda chave nenhuma.
- A trilha é gerada por código (`musica.js`), sem músicas de terceiros.
- Fonte Inter, licença OFL (veja `fonts/LICENSE-Inter.txt`).

## Rodar
Easypanel: app com origem GitHub, caminho `video-service`, Dockerfile, porta 3000, **sem domínio público**.
O n8n chama pela rede interna: `POST http://<projeto>_<serviço>:3000/render`.

## Pedido
`POST /render` com JSON:
`texto`, `fonte_voz`, `voz_reserva` (true/false), `palavras` ([{t, ini}] em segundos), `audio_b64` (MP3), `titulo`, `referencia`, `paleta` (0–5), `musica` (true/false), `volume_musica` (0–1), `semente`.
Resposta: o MP4. `GET /saude` responde `{"ok":true}`.
