// Nó: Prévia | montar
// Monta a prévia, guarda para aprovação e divide em partes para o Telegram. Nada é publicado.
const b = $('Entendimento | ler').first().json;
// Postagem da agenda com a publicação automática ligada (/auto pausar desliga): segue direto para o vídeo, sem prévia no Telegram.
const auto = !!(b.agenda && $getWorkflowStaticData('global').autoPublicar !== false);
const ref = $('Referências | filtrar e montar criação').first().json;
const r = $input.first().json;
const e = b.entendimento;
const store = $getWorkflowStaticData('global');
const drafts = store.abrDrafts ?? (store.abrDrafts = {});
const now = Date.now();
const levou = Math.max(1, Math.round((now - b.inicio) / 1000));
const tempo = levou < 90 ? levou + ' s' : Math.round(levou / 60) + ' min';
const out = (texto) => {
  const partes = []; let p = '';
  for (const linha of texto.split('\n')) {
    let l = linha;
    while (l.length > 3400) { if (p) { partes.push(p); p = ''; } partes.push(l.slice(0, 3400)); l = l.slice(3400); }
    if ((p + '\n' + l).length > 3400) { partes.push(p); p = l; } else p = p ? p + '\n' + l : l;
  }
  if (p) partes.push(p);
  return partes.map((t, i) => ({ json: { chat_id: b.chat, text: partes.length > 1 ? '(' + (i + 1) + '/' + partes.length + ')\n' + t : t, ref: idRef } }));
};
let idRef = null;
let c = null;
try { c = JSON.parse(r.choices[0].message.content); } catch (err) { c = null; }
if (!c || typeof c !== 'object') {
  const m = JSON.stringify(r.error || r).toLowerCase();
  const motivo = m.includes('rate') || m.includes('429') || m.includes('limit') ? 'o limite grátis da IA (Groq) foi atingido por agora' : 'a IA não respondeu direito';
  const quem = b.agenda ? 'A postagem agendada do ' + (b.agenda.rede === 'instagram' ? 'Instagram' : 'Facebook') + ' das ' + b.agenda.h + ' (' + b.agenda.tema + ') não foi criada' : 'Não consegui escrever o conteúdo';
  return out(quem + ': ' + motivo + '. Nada foi publicado. ' + (b.agenda ? 'A próxima da agenda segue normal.' : 'Tente de novo em alguns minutos.'));
}
const porId = Object.fromEntries((ref.candidatos || []).map(v => [v.id, v]));
const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mi' : n >= 1e3 ? Math.round(n / 1e3) + ' mil' : String(n);
const dur = (s) => s ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : '';
const refs = (Array.isArray(c.referencias) ? c.referencias : []).filter(x => x && porId[x.id]).slice(0, 3);
const L = [];
idRef = String($execution.id) + '-' + now.toString(36);
if (!/^[a-z0-9-]+$/.test(idRef)) throw new Error('ID de prévia inválido');
L.push('Abrasuamente | Prévia #' + idRef);
if (b.agenda) L.push('Postagem agendada do ' + (b.agenda.rede === 'instagram' ? 'Instagram' : 'Facebook') + ' ' + b.agenda.n + '/' + (b.agenda.total || 3) + ' · ' + (auto ? 'publicação automática às ' : 'programada para ') + b.agenda.h + ' · ' + b.agenda.tema);
L.push((b.modo === 'radar' ? 'Radar: ' : 'Pedido: ') + (e.resumo || b.pedido).toString().slice(0, 300));
if (b.modo === 'ajuste') L.push('Ajuste aplicado: ' + b.ajuste);
L.push('');

const nomeRede = (rd) => rd === 'instagram' ? 'Instagram' : 'Facebook';
if (b.modo === 'radar') {
  if (Array.isArray(c.padroes) && c.padroes.length) { L.push('📈 O que está funcionando:'); c.padroes.slice(0, 6).forEach(p => L.push('• ' + p)); L.push(''); }
  if (Array.isArray(c.ideias) && c.ideias.length) { L.push('💡 Ideias de pauta:'); c.ideias.slice(0, 8).forEach((it, i) => L.push((i + 1) + '. ' + nomeRede(String(it.rede).toLowerCase()) + ': ' + it.ideia + (it.gancho ? '\n   Gancho: “' + it.gancho + '”' : ''))); L.push(''); }
} else {
  if (c.titulo) L.push('🎬 ' + c.titulo);
  if (c.gancho_video) L.push('⚡ Gancho do 1º segundo: “' + c.gancho_video + '”');
  const rot = Array.isArray(c.roteiro) ? c.roteiro : [];
  if (rot.length) {
    L.push(e.tipo === 'imagem' ? 'Arte:' : 'Roteiro' + (e.duracao_seg ? ' (' + e.duracao_seg + ' s)' : '') + ':');
    rot.forEach(s => {
      L.push('▸ ' + (s.tempo ? s.tempo + ' · ' : '') + (s.cena || ''));
      if (s.texto_na_tela) L.push('   Tela: “' + s.texto_na_tela + '”');
      if (s.narracao) L.push('   Narração: “' + s.narracao + '”');
    });
  }
  if (c.texto_final) L.push('Final: “' + c.texto_final + '”');
  if (c.referencia_biblica) L.push('Versículo: ' + c.referencia_biblica);
  if (c.trilha) L.push('Trilha: ' + c.trilha);
  if (Array.isArray(c.formatos) && c.formatos.length) L.push('Formatos: ' + c.formatos.map(f => f.formato + (f.ajuste ? ' (' + f.ajuste + ')' : '')).join(' · '));
  L.push('');
  const redes = c.redes && typeof c.redes === 'object' ? c.redes : {};
  for (const rd of e.redes) {
    const x = redes[rd]; if (!x) continue;
    L.push('📱 ' + nomeRede(rd) + ' (' + b.nichos[rd].perfil + ')');
    if (x.gancho) L.push('Gancho: “' + x.gancho + '”');
    if (x.legenda) L.push('Legenda:\n' + x.legenda);
    if (x.chamada && !String(x.legenda || '').includes(x.chamada)) L.push('Chamada: ' + x.chamada);
    if (Array.isArray(x.hashtags) && x.hashtags.length) L.push(x.hashtags.map(h => (String(h).startsWith('#') ? h : '#' + h)).join(' '));
    L.push('');
  }
  if (c.prompt_visual) { L.push('🎨 Prompt para gerar as imagens/cenas:\n' + c.prompt_visual); L.push(''); }
}
if (refs.length) {
  L.push('🔎 Vídeos parecidos que se encaixam (só inspiração, nada copiado):');
  refs.forEach((x, i) => { const v = porId[x.id]; L.push((i + 1) + '. ' + v.titulo + ' · ' + v.canal + ' · ' + fmt(v.views) + ' visualizações' + (v.duracao ? ' · ' + dur(v.duracao) : '') + '\n   ' + v.url + '\n   Aproveitar: ' + (x.o_que_aproveitar || x.por_que_encaixa || x.por_que_funciona || '')); });
} else if (ref.motivoBusca) L.push('🔎 Sem referências do YouTube: ' + ref.motivoBusca + '.');
else L.push('🔎 Nenhum vídeo achado se encaixou no pedido; criei só com o seu texto.');
L.push('');
if (b.modo !== 'radar') {
  const tudo = JSON.stringify(c).normalize('NFC');
  const faltou = (b.citacoes || []).filter(q => !tudo.includes(q.normalize('NFC')));
  if (faltou.length) L.push('⚠️ Confira: não achei no roteiro, exatamente como você escreveu: ' + faltou.map(q => '“' + q + '”').join('; '));
  if (Array.isArray(c.checagem) && c.checagem.length) { L.push('✅ Conferido:'); c.checagem.slice(0, 8).forEach(x => L.push('• ' + x)); }
  L.push('Ao aprovar, eu crio o vídeo MP4 vertical (Reels) com esses textos e mando aqui para você conferir. Nada é publicado antes de você tocar em Publicar.');
}
// Guarda para aprovar, pedir ajuste e não repetir versículos na agenda.
const cut = (v, n) => String(v ?? '').slice(0, n);
const conteudo = b.modo === 'radar' ? null : {
  titulo: cut(c.titulo, 200),
  gancho_video: cut(c.gancho_video, 90),
  roteiro: (Array.isArray(c.roteiro) ? c.roteiro : []).slice(0, 8).map(s => ({ tempo: cut(s.tempo, 30), texto_na_tela: cut(s.texto_na_tela, 220), narracao: cut(s.narracao, 400) })),
  texto_final: cut(c.texto_final, 220), referencia_biblica: cut(c.referencia_biblica, 60),
  duracao: Number(e.duracao_seg) || 0, redes: Array.isArray(e.redes) && e.redes.length ? e.redes : ['instagram', 'facebook'],
  legendas: Object.fromEntries(['instagram', 'facebook'].map(rd => { const x = (c.redes || {})[rd] || {}; return [rd, { gancho: cut(x.gancho, 160), legenda: cut(x.legenda, 2000), chamada: cut(x.chamada, 300), hashtags: (Array.isArray(x.hashtags) ? x.hashtags : []).slice(0, 30).map(h => cut(h, 60)) }]; }))
};
drafts[idRef] = { chat: b.chat, status: b.modo === 'radar' ? 'radar' : 'pending', pedido: b.pedido, dica: b.dica || '', modo: b.modo, resumo: String((c.titulo || '') + ' | ' + (e.resumo || '')).slice(0, 400), agenda: b.agenda || null, conteudo, until: now + 7 * 86400000 };
if (b.modo === 'ajuste' && drafts[b.refAnterior]?.status === 'adjust') drafts[b.refAnterior].status = 'superseded';
if (b.agenda && c.referencia_biblica) {
  const vs = store.agendaVersiculos ?? (store.agendaVersiculos = {});
  const k = b.agenda.rede + '|' + b.agenda.tema;
  vs[k] = [String(c.referencia_biblica).slice(0, 40), ...(vs[k] || []).filter(v => v !== c.referencia_biblica)].slice(0, 20);
}
if (auto && idRef && b.modo !== 'radar') return [{ json: { auto: true, ref: idRef, chat_id: b.chat } }];
L.push('Levou ' + tempo + '.');
const res = out(L.join('\n'));
if (b.modo === 'radar') res.forEach(i => { i.json.ref = null; });
return res;
