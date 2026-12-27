// Nó: Voz | preparar
const VOZ = 'Charon';
const MODELO_VOZ = 'gemini-3.8-flash-tts';
const ESTILO = 'Leia em português do Brasil, com voz acolhedora e firme. Diga a primeira frase com energia, como quem chama a atenção de alguém, e o resto com calma, como um devocional cristão.';
// Prepara a narração da prévia aprovada para a voz do Gemini (grátis). Se ela falhar, o serviço usa a voz Piper.
// Nada é publicado aqui.
const ent = $('Entender mensagem').first().json;
const store = $getWorkflowStaticData('global');
const d = (store.abrDrafts || {})[ent.ref];
const c = (d && d.conteudo) || {};
const limpa = (t) => String(t || '').replace(/\s+/g, ' ').trim();
const partes = [];
for (const s of c.roteiro || []) { const t = limpa(s.narracao) || limpa(s.texto_na_tela); if (t) partes.push(/[.!?]$/.test(t) ? t : t + '.'); }
const fim = limpa(c.texto_final);
if (fim && !partes.join(' ').includes(fim)) partes.push(/[.!?]$/.test(fim) ? fim : fim + '.');
// Gancho no 1º segundo: a narração começa pela frase do gancho (se o roteiro ainda não começar por ela).
const gancho = limpa(c.gancho_video || (c.legendas && Object.values(c.legendas).map(x => x && x.gancho).find(Boolean)) || '').split(' ').slice(0, 10).join(' ');
const ganchoFrase = gancho ? (/[.!?]$/.test(gancho) ? gancho : gancho + '.') : '';
const semAcento = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
if (ganchoFrase && !semAcento(partes.join(' ')).startsWith(semAcento(ganchoFrase))) partes.unshift(ganchoFrase);
let texto = partes.join(' ');
if (!texto) texto = limpa(c.titulo) || 'Abra sua mente.';
const palavras = texto.split(' ').filter(Boolean).slice(0, 220);
texto = palavras.join(' ');
const redes = (c.redes || []).map(x => x === 'instagram' ? 'Instagram' : 'Facebook').join(' e ');
return [{ json: {
  chat_id: ent.chat, ref: ent.ref, inicio: ent.inicio, texto, palavras, gancho: ganchoFrase, titulo: limpa(c.titulo), referencia: limpa(c.referencia_biblica), redes,
  gemini: { model: MODELO_VOZ, input: [{ type: 'user_input', content: [{ type: 'text', text: texto, annotations: [{ type: 'speech_metadata', style: ESTILO }] }] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: VOZ }] } }
} }];
