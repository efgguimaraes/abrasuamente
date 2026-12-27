// Nó: Story 2 | convite
// Convite curto para responder (sem figurinha, porque a API não permite). Texto sem emoji, porque vai escrito no vídeo.
const p = $('Story | preparar').first().json;
const CONVITES = [
  'Qual é o seu pedido de oração hoje? Responda este story e vamos orar por você.',
  'Mande o vídeo de hoje para alguém que precisa ouvir isso. Deus pode usar você.',
  'De 0 a 10, como está a sua fé hoje? Responda este story.',
  'Você não está sozinho. Me conte pelas mensagens como posso orar por você.'
];
const n = (new Date().getHours() + (p.rede === 'facebook' ? 1 : 0)) % CONVITES.length;
const texto = CONVITES[n];
const gancho = texto.split(/(?<=[?.!])\s/)[0];
return [{ json: { ...p, convite: texto, pedido: { texto, gancho, palavras: [], audio_b64: '', voz_reserva: false, titulo: '', referencia: '', paleta: (n + 2) % 6, semente: 77 + n, musica: true } } }];