// Nó: Vídeo | guardar
// Guarda o vídeo enviado ao Telegram para o botão Publicar usar depois.
const v = $('Vídeo | pronto').first().json;
const r = $input.first().json;
const res = r.result || r;
const fileId = res?.video?.file_id || res?.document?.file_id || res?.animation?.file_id;
const store = $getWorkflowStaticData('global');
const drafts = store.abrDrafts ?? (store.abrDrafts = {});
const d = drafts[v.ref];
if (!d) return [];
if (!fileId) { d.status = 'video_failed'; return [{ json: { chat_id: v.chat_id, text: '⚠️ Criei o vídeo da prévia #' + v.ref + ', mas o Telegram não aceitou o envio' + (r.error ? ' (' + String(r.error.message || r.error).slice(0, 120) + ')' : '') + '. Nada foi publicado. Toque em ✅ Aprovar de novo para tentar outra vez.' } }]; }
d.status = 'video_ready'; d.fileId = fileId; d.video = { duracao: v.duracao, arquivo: v.arquivo, criado: Date.now() };
// Postagem automática da agenda: publica agora, sem esperar o botão.
if ($('Entender mensagem').first().json.auto === true && d.agenda && store.autoPublicar !== false) return [{ json: { auto: { acao: 'publicar', ref: v.ref } } }];
return [];
