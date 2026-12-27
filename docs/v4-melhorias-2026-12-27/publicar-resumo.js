// Nó: Publicar | resumo
// Junta o resultado do Facebook e do Instagram e avisa no Telegram.
const p = $('Publicar | conferir Página').first().json;
const store = $getWorkflowStaticData('global');
const d = (store.abrDrafts || {})[p.ref];
const ex = (n) => { try { return $(n).isExecuted; } catch (e) { return false; } };
const j = (n) => { try { return $(n).last().json; } catch (e) { return {}; } };
const autoPub = !!(d && d.auto && d.agenda);
const L = [autoPub ? '🤖 Abrasuamente | Publicado automaticamente (#' + p.ref + ')' : 'Abrasuamente | Publicação do vídeo #' + p.ref];
if (autoPub) {
  L.push((d.agenda.rede === 'instagram' ? 'Instagram' : 'Facebook') + ' · ' + d.agenda.h + ' · ' + d.agenda.tema);
  if (d.conteudo?.titulo) L.push('🎬 ' + String(d.conteudo.titulo).slice(0, 150));
  const lg = String(((d.conteudo?.legendas || {})[d.agenda.rede] || {}).legenda || '').split('\n')[0].slice(0, 200);
  if (lg) L.push('📝 ' + lg);
}
let ok = 0, tent = 0;
const publicadas = { ...(d?.pubRedes || {}) };
if (p.fb) {
  tent++;
  const r = ex('Facebook | publicar vídeo') ? j('Facebook | publicar vídeo') : (ex('Facebook | erro de envio') ? j('Facebook | erro de envio') : {});
  if (r.id && !r.error) { ok++; publicadas.facebook = String(r.id); L.push('✅ Facebook: publicado. https://www.facebook.com/' + p.pagina + '/videos/' + r.id); }
  else L.push('❌ Facebook: não publicou' + (r.error ? ' (' + String(r.error.message || JSON.stringify(r.error)).slice(0, 160) + ')' : '') + '.');
}
if (p.ig) {
  tent++;
  const pub = ex('Instagram | publicar') ? j('Instagram | publicar') : {};
  const link = ex('Instagram | link do post') ? j('Instagram | link do post') : {};
  const dec = ex('Instagram | decidir') ? j('Instagram | decidir') : {};
  const cri = ex('Instagram | criar Reels') ? j('Instagram | criar Reels') : {};
  if (pub.id && !pub.error) { ok++; publicadas.instagram = String(pub.id); L.push('✅ Instagram: publicado como Reels.' + (link.permalink ? ' ' + link.permalink : '')); }
  else {
    const motivo = (pub.error && pub.error.message) || (dec.estado === 'erro' && dec.motivo) || (cri.error && cri.error.message) || 'motivo não informado';
    L.push('❌ Instagram: não publicou (' + String(motivo).slice(0, 200) + ').');
  }
}
if (d) {
  d.pubRedes = publicadas;
  const n = ['facebook', 'instagram'].filter(r => publicadas[r]).length;
  d.status = n === 2 ? 'published' : n === 1 ? 'partial' : 'video_ready';
  if (ok) d.publicado = Date.now();
}
if (ok === 0) L.push(autoPub ? 'Nada foi publicado. Não vou tentar de novo sozinho; se quiser, toque em Publicar no vídeo acima.' : 'Nada foi publicado nesta tentativa. Você pode tentar novamente pela prévia.');
if (autoPub && ok) L.push('Para pausar as automáticas: /auto pausar');
else if (ok < tent) L.push('Uma rede ficou pendente. Na prévia, toque só no botão dessa rede para tentar novamente.');
return [{ json: { chat_id: p.chat_id, text: L.join('\n') } }];
