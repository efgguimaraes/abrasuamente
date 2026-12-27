// Nó: Vídeo | pedido
// Junta a voz (se o Gemini respondeu) com o texto e monta o pedido para o serviço de vídeo.
const p = $('Voz | preparar').first().json;
const g = $input.first().json || {};
let audio = '';
for (const st of g.steps || []) for (const c of st.content || []) if (c.type === 'audio' && c.data) audio = c.data;
const temVoz = !!audio;
let n = 0; for (const ch of String(p.ref)) n += ch.charCodeAt(0);
return [{ json: {
  ...p, temVoz, erroVoz: temVoz ? '' : String((g.error && (g.error.message || JSON.stringify(g.error))) || 'sem resposta da voz').slice(0, 160),
  pedido: { texto: p.texto, gancho: p.gancho || '', palavras: [], audio_b64: audio, fonte_voz: 'gemini', voz_reserva: true, titulo: p.titulo, referencia: p.referencia, paleta: n % 6, semente: n, musica: true }
} }];
