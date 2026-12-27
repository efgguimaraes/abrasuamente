# Fluxo v4: gancho, agenda de 3 por dia, publicação automática, Stories e resumo diário (27/12/2026)

Pedidos do Eduardo em 27/12: vídeos com mais de 1.000 visualizações, nichos evangélico e motivacional,
3 Reels por dia em cada rede (manhã, tarde e noite), publicação automática sem aprovação com informativo no Telegram,
2 Stories por Reels no Instagram e no Facebook, e resumo diário com os números do dia anterior.

- Agenda: Instagram 06:55, 11:55 e 19:55; Facebook 07:25, 12:25 e 20:55 (o vídeo sai uns 5 minutos depois).
- Roteiro com gancho de até 8 palavras no 1º segundo, Reels de 8 a 15 s, legenda com o gancho e convite para mandar e seguir.
- Publicação automática só das postagens da agenda; pedidos feitos no Telegram continuam com prévia e botão Publicar.
- `/auto pausar` volta a pedir aprovação; `/auto ligar` volta ao automático; `/agenda pausar` para tudo.
- Se a publicação falhar, avisa no Telegram e não tenta de novo em loop.
- Stories: o próprio vídeo do Reels e um convite curto para responder (a API da Meta não aceita enquete, caixa de perguntas nem repost do Reels).
- Resumo às 8h: visualizações, alcance, curtidas, comentários, envios e salvos do dia anterior, quando a chave da Meta permitir ler.

Nós de código alterados ou novos:
- `agenda-escolher-postagem.js`: Agenda | escolher postagem (alterado)
- `entender-mensagem.js`: Entender mensagem (alterado)
- `resposta-rpida.js`: Resposta rápida (alterado)
- `referncias-filtrar-e-montar-criao.js`: Referências | filtrar e montar criação (alterado)
- `prvia-montar.js`: Prévia | montar (alterado)
- `voz-preparar.js`: Voz | preparar (alterado)
- `vdeo-pedido.js`: Vídeo | pedido (alterado)
- `vdeo-pronto.js`: Vídeo | pronto (alterado)
- `vdeo-guardar.js`: Vídeo | guardar (alterado)
- `publicar-resumo.js`: Publicar | resumo (alterado)
- `auto-aprovar.js`: Auto | aprovar (novo)
- `story-preparar.js`: Story | preparar (novo)
- `story-1-pedido.js`: Story 1 | pedido (novo)
- `story-1-anexar.js`: Story 1 | anexar (novo)
- `story-1-medir.js`: Story 1 | medir (novo)
- `story-2-convite.js`: Story 2 | convite (novo)
- `story-2-dados.js`: Story 2 | dados (novo)
- `story-2-pedido.js`: Story 2 | pedido (novo)
- `story-2-anexar.js`: Story 2 | anexar (novo)
- `story-2-medir.js`: Story 2 | medir (novo)
- `story-resumo.js`: Story | resumo (novo)
- `resumo-perodo.js`: Resumo | período (novo)
- `resumo-montar.js`: Resumo | montar (novo)

O serviço de vídeo (`video-service/render.js`) mostra o gancho grande desde o primeiro quadro.
