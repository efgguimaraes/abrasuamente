// Nó: Vídeo | pronto
// Deixa o vídeo pronto para o Telegram, venha ele do serviço (com voz e música) ou do gerador mudo de reserva.
const it = $input.first();
const autoAgora = $('Entender mensagem').first().json.auto === true;
const reserva = $('Vídeo | criar MP4').isExecuted;
const p = $('Voz | preparar').first().json;
const pd = $('Vídeo | pedido').isExecuted ? $('Vídeo | pedido').first().json : {};
let dur = 0, legenda = '', arquivo = 'abrasuamente-' + p.ref + '.mp4', obs = '';
if (reserva) {
  const v = $('Vídeo | criar MP4').first().json;
  dur = v.duracao; arquivo = v.arquivo;
  obs = '⚠️ Saiu sem voz e sem música, porque o serviço de vídeo não respondeu.';
} else {
  dur = Math.round(Number((it.json && it.json.headers && it.json.headers['x-duracao']) || 0));
  const fv = String((it.json && it.json.headers && it.json.headers['x-voz']) || '');
  obs = fv === 'gemini' ? '🎙️ Com voz (Gemini) e música.' : fv === 'piper' ? '🎙️ Com voz de reserva (Piper) e música. O Gemini não respondeu' + (pd.erroVoz ? ': ' + pd.erroVoz : '') + '.' : '🎵 Com música, sem voz (as duas vozes falharam).';
}
const levou = Math.max(1, Math.round((Date.now() - p.inicio) / 1000));
legenda = 'Abrasuamente | Vídeo #' + p.ref + '\n' + (p.titulo ? '🎬 ' + p.titulo.slice(0, 200) + '\n' : '') + (dur ? dur + ' s · ' : '') + 'criado em ' + levou + ' s\n' + obs + '\n' +
  (autoAgora ? '🤖 Postagem automática da agenda: estou publicando agora. Para pausar as automáticas: /auto pausar' : 'Escolha abaixo onde publicar: Instagram, Facebook ou as duas redes da Abrasuamente. Nada foi publicado ainda.');
return [{ json: { ok: true, chat_id: p.chat_id, ref: p.ref, legenda, arquivo, duracao: dur, silencioso: autoAgora }, binary: it.binary }];
