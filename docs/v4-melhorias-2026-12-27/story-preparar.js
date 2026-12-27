// Nó: Story | preparar
// Depois de um Reels automático publicado, solta 2 Stories na mesma rede: o próprio vídeo e um convite para responder.
// A API da Meta não aceita figurinhas (enquete, caixa de perguntas) nem repostar o Reels; por isso o convite é um vídeo curto com texto.
const p = $('Publicar | conferir Página').first().json;
const st = $getWorkflowStaticData('global');
const d = (st.abrDrafts || {})[p.ref];
if (!d || !d.auto || !d.agenda || st.autoPublicar === false) return [];
const rede = d.agenda.rede;
if (!(d.pubRedes || {})[rede]) return [];
if (!$('Meta | conferir Página').first().json.access_token) return [];
return [{ json: { ref: p.ref, chat_id: p.chat_id, rede, tema: d.agenda.tema, h: d.agenda.h } }];