# Melhorias do fluxo v4 (27/12/2026)

Código dos 5 nós de código do fluxo "ABRASUAMENTE | Marketing | Feed e Reels | v4 voz e música", com o plano de crescimento:

- `agenda.js` → nó **Agenda | escolher postagem**: 2 vídeos por dia em cada rede (Instagram 7:00 e 20:00; Facebook 7:30 e 21:00), séries fixas por dia da semana (Versículo do dia, Oração de 15 segundos, Segunda do recomeço, Boa noite com Deus, Motivação com fé), Reels de 8 a 15 s.
- `referencias.js` → nó **Referências | filtrar e montar criação**: regras 7 a 9 (duração curta, gancho no 1º segundo, legenda com gancho e convite para mandar/seguir) e o campo `gancho_video`.
- `previa.js` → nó **Prévia | montar**: mostra e guarda o gancho.
- `voz.js` → nó **Voz | preparar**: a narração começa pelo gancho; primeira frase com mais energia.
- `pedido.js` → nó **Vídeo | pedido**: manda o gancho para o serviço de vídeo.

O serviço de vídeo (`video-service/render.js`) mostra o gancho grande no centro desde o primeiro quadro e só depois a marca "Abra Sua Mente".
A publicação continua só pelo botão Publicar no Telegram.
