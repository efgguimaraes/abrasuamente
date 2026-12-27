// Nó: Entender mensagem
// Recebe a mensagem do Telegram (ou o teste manual), confere se é do Eduardo e decide o caminho.
const u = $input.first().json;
const CHAT = '756796238';
const OWNER = '756796238';
// Passos automáticos da agenda (vêm do próprio fluxo, nunca do Telegram): criar o vídeo e publicar.
if (u.auto && typeof u.auto === 'object') {
  const st = $getWorkflowStaticData('global');
  const dr = (st.abrDrafts || {})[String(u.auto.ref || '')];
  const agora = Date.now();
  const hr = new Date(agora).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
  const bs = { chat: CHAT, inicio: agora, hora: hr, auto: true };
  if (!dr || !dr.agenda || st.autoPublicar === false) return [];
  if (u.auto.acao === 'aprovar' && dr.conteudo && dr.status === 'pending') { dr.status = 'rendering'; dr.renderAte = agora + 15 * 60000; return [{ json: { ...bs, rota: 'video', ref: u.auto.ref } }]; }
  if (u.auto.acao === 'publicar' && dr.fileId && dr.status === 'video_ready') {
    const alvo = (dr.conteudo?.redes || []).filter(r => ['instagram', 'facebook'].includes(r) && !dr.pubRedes?.[r]);
    if (!alvo.length) return [];
    dr.status = 'publishing'; dr.pubAte = agora + 20 * 60000; dr.auto = true;
    return [{ json: { ...bs, rota: 'publicar', ref: u.auto.ref, redesPublicacao: alvo } }];
  }
  return [];
}
let q = null, m = null, f = null;
if (u.teste_manual) {
  m = { chat: { id: CHAT, type: 'private' }, from: { id: OWNER }, text: u.texto };
  f = m.from;
} else {
  q = u.callback_query;
  m = q ? q.message : u.message;
  f = q ? q.from : m?.from;
}
if (!m || m.chat?.type !== 'private' || String(m.chat.id) !== CHAT || !f || String(f.id) !== OWNER || f.is_bot) return [];

const store = $getWorkflowStaticData('global');
const drafts = store.abrDrafts ?? (store.abrDrafts = {});
const now = Date.now();
for (const k of Object.keys(drafts)) if (drafts[k].until < now) delete drafts[k];
const hora = new Date(now).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
const base = { chat: CHAT, inicio: now, hora };
const STATUS = { published: 'já publicado', partial: 'publicado só em parte', publish_failed: 'a publicação falhou', skipped: 'marcado para não publicar', publishing: 'em publicação', rendering: 'criando o vídeo', video_ready: 'pronto para publicar', pending: 'aguardando aprovação', approved: 'aprovado sem vídeo' };

if (q) {
  const txt = String(m.text || m.caption || '');
  const refP = txt.match(/^Abrasuamente \| Prévia #([a-z0-9-]+)$/m)?.[1];
  const refV = txt.match(/^Abrasuamente \| Vídeo #([a-z0-9-]+)$/m)?.[1];
  if (refP && ['ab:approve', 'ab:adjust'].includes(q.data)) {
    const d = drafts[refP];
    // Aprovar com o conteúdo guardado: segue para criar o vídeo.
    if (q.data === 'ab:approve' && d && d.chat === CHAT && d.conteudo && ['pending', 'video_failed'].includes(d.status)) {
      d.status = 'rendering'; d.renderAte = now + 15 * 60000;
      return [{ json: { ...base, rota: 'video', ref: refP } }];
    }
    if (q.data === 'ab:approve' && d && d.status === 'rendering' && (d.renderAte || 0) > now) return [{ json: { ...base, rota: 'aviso', aviso: 'O vídeo da prévia #' + refP + ' já está sendo criado. Ele chega aqui em instantes.' } }];
    return [{ json: { ...base, rota: 'botao', decisao: q.data.slice(3), ref: refP } }];
  }
  if (refV && ['ab:pub', 'ab:pub_ig', 'ab:pub_fb', 'ab:pub_both', 'ab:skip'].includes(q.data)) {
    const d = drafts[refV];
    if (!d || d.chat !== CHAT) return [{ json: { ...base, rota: 'aviso', aviso: 'Esse vídeo expirou. Peça o conteúdo de novo para gerar outro.' } }];
    if (q.data === 'ab:skip') {
      if (d.status === 'video_ready') { d.status = 'skipped'; return [{ json: { ...base, rota: 'aviso', aviso: '👍 Certo, o vídeo #' + refV + ' não será publicado. Ele continua no chat se você quiser baixar.' } }]; }
      return [{ json: { ...base, rota: 'aviso', aviso: 'O vídeo #' + refV + ' está como: ' + (STATUS[d.status] || d.status) + '. Nada mudou.' } }];
    }
    // A aprovação de vídeo visual pode recuperar o identificador do arquivo do próprio botão do Telegram.
    if(d.visual && !d.fileId && d.status==='video_ready' && m.from?.is_bot===true && String(m.from?.id)==='9294643073' && (!d.messageId || String(m.message_id)===d.messageId) && m.video?.file_id) d.fileId=String(m.video.file_id);
    if (d.fileId && (d.status === 'video_ready' || (d.status === 'partial' && d.pubRedes))) {
      const mapa = { 'ab:pub_ig': ['instagram'], 'ab:pub_fb': ['facebook'], 'ab:pub_both': ['instagram', 'facebook'] };
      const alvos = mapa[q.data] || (d.conteudo?.redes?.length ? d.conteudo.redes : ['instagram', 'facebook']);
      const pendentes = [...new Set(alvos)].filter(r => ['instagram', 'facebook'].includes(r) && !d.pubRedes?.[r]);
      if (!pendentes.length) return [{ json: { ...base, rota: 'aviso', aviso: 'Esse vídeo já saiu no destino escolhido. Não publiquei de novo.' } }];
      d.status = 'publishing'; d.pubAte = now + 20 * 60000;
      return [{ json: { ...base, rota: 'publicar', ref: refV, redesPublicacao: pendentes } }];
    }
    if (d.status === 'publishing' && (d.pubAte || 0) > now) return [{ json: { ...base, rota: 'aviso', aviso: 'O vídeo #' + refV + ' já está sendo publicado. Eu aviso quando terminar.' } }];
    return [{ json: { ...base, rota: 'aviso', aviso: 'O vídeo #' + refV + ' está como: ' + (STATUS[d.status] || d.status) + '. Não publiquei de novo.' } }];
  }
  return [];
}

// MODO VISUAL: foto de referência opcional; textos com estilo visual explícito usam a criação de personagens.
const styleFor=(value,hasPhoto=false)=>{
 const x=String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return /anime|manga/.test(x)?'anime':/\b3d\b|tridimensional/.test(x)?'3D animated illustration':/realista|fotografic|foto real/.test(x)?'realistic cinematic illustration':/aquarela/.test(x)?'watercolor illustration':/quadrinho/.test(x)?'comic illustration':/\b2d\b|desenho|cartoon|ilustrad|ilustracao|animacao/.test(x)?'2D animated cartoon illustration':hasPhoto?'art style matching the supplied image':'2D animated cartoon illustration';
};
if (Array.isArray(m.photo) && m.photo.length) {
 const legenda=String(m.caption||'').trim();if(legenda.length<8)return [{json:{...base,rota:'aviso',aviso:'Envie o desenho como foto junto com a descrição na legenda. Ex.: O avô ensina o neto a confiar em Deus. Para imagem avulsa, comece com /foto.'}}];
 const foto=m.photo.filter(x=>x.file_id&&(!x.file_size||x.file_size<=6000000)).at(-1);
 if(!foto)return [{json:{...base,rota:'aviso',aviso:'Envie uma foto menor (até 6 MB).'}}];
 const tipo=/^\/foto(?:@\w+)?\s/i.test(legenda)?'foto':'video';const pedido=legenda.replace(/^\/(foto|anime|desenho|realista|ilustrado|video)(?:@\w+)?\s*/i,'').trim();
 if(pedido.length<5)return [{json:{...base,rota:'aviso',aviso:'Escreva junto com a foto o que você quer criar.'}}];
 const desc=pedido.toLowerCase();const estilo=styleFor(legenda,true);
 const dur=Number(desc.match(/(\d+)\s*(?:segundos|s\b)/)?.[1]||18);
 return [{json:{...base,rota:'visual',fileId:foto.file_id,pedido:pedido.slice(0,2000),tipo,estilo,segundos:Math.max(12,Math.min(24,dur))}}];
}
if (/^\/estilos(?:@\w+)?\s*$/i.test(String(m.text||'')))return [{json:{...base,rota:'aviso',aviso:'🎨 Escreva sua ideia com o estilo (anime, desenho 2D, 3D, aquarela, quadrinhos ou realista), com ou sem foto. Ex.: /desenho 20 segundos sobre Lucas 2:9-10. Para imagem avulsa, use /foto. Se preferir o vídeo tradicional, não indique estilo visual.'}}];
const texto = typeof m.text === 'string' ? m.text : (typeof m.caption === 'string' ? m.caption : null);
if (texto === null) return [{ json: { ...base, rota: 'aviso', aviso: 'Por enquanto eu só leio texto. Escreva o pedido em uma mensagem.' } }];
let t = texto.trim();

if (!t || /^\/?(start|ajuda|help)(?:@\w+)?$/i.test(t)) return [{ json: { ...base, rota: 'ajuda' } }];

// Ajuste: "/ajuste CÓDIGO o que mudar", ou a próxima mensagem depois de tocar em "Pedir ajuste".
let ajusteRef = null, ajusteTexto = '';
const adj = t.match(/^\/ajuste\s+([a-z0-9-]+)\s+([\s\S]+)$/i);
if (adj) { ajusteRef = adj[1]; ajusteTexto = adj[2].trim(); }
else if (/^\/ajuste\b/i.test(t)) return [{ json: { ...base, rota: 'aviso', aviso: 'Para ajustar, toque em "🔴 Pedir ajuste" na prévia e depois escreva o que quer mudar.' } }];
else if (!t.startsWith('/')) {
  const aberto = Object.entries(drafts)
    .filter(([, d]) => d.chat === CHAT && d.status === 'adjust' && (d.ajusteAte || 0) > now)
    .sort((a, b) => (b[1].ajusteAte || 0) - (a[1].ajusteAte || 0))[0];
  if (aberto) { ajusteRef = aberto[0]; ajusteTexto = t; }
}
if (ajusteRef) {
  const d = drafts[ajusteRef];
  if (!d || d.chat !== CHAT || d.status !== 'adjust') return [{ json: { ...base, rota: 'aviso', aviso: 'Não achei essa prévia para ajustar (ela pode ter expirado). Envie o pedido de novo.' } }];
  return [{ json: { ...base, rota: 'pedido', modo: 'ajuste', pedido: d.pedido, ajuste: ajusteTexto, refAnterior: ajusteRef, resumoAnterior: d.resumo || '', dica: d.dica || '' } }];
}

const au = t.match(/^\/auto(?:@\w+)?\s*(.*)$/i);
if (au) {
  const w = au[1].trim().toLowerCase();
  if (/^(pausar|parar|desligar)/.test(w)) { store.autoPublicar = false; return [{ json: { ...base, rota: 'aviso', aviso: '⏸️ Publicação automática pausada. As postagens da agenda voltam a chegar como prévia para você aprovar. Para voltar: /auto ligar' } }]; }
  if (/^(ligar|voltar|retomar|ativar)/.test(w)) { store.autoPublicar = true; return [{ json: { ...base, rota: 'aviso', aviso: '▶️ Publicação automática ligada. As postagens da agenda saem sozinhas e eu mando aqui o que foi publicado. Para pausar: /auto pausar' } }]; }
  return [{ json: { ...base, rota: 'aviso', aviso: 'Publicação automática: ' + (store.autoPublicar === false ? 'pausada' : 'ligada') + '.\n/auto pausar  para parar · /auto ligar  para voltar' } }];
}
const ag = t.match(/^\/agenda(?:@\w+)?\s*(.*)$/i);
if (ag) {
  const w = ag[1].trim().toLowerCase();
  const acao = /^(pausar|parar|desligar)/.test(w) ? 'pausar' : /^(ligar|voltar|retomar|ativar)/.test(w) ? 'ligar' : 'ver';
  return [{ json: { ...base, rota: 'agenda', acao } }];
}

const radar = t.match(/^\/radar(?:@\w+)?\s*([\s\S]*)$/i);
if (radar) {
  if (!radar[1].trim()) return [{ json: { ...base, rota: 'aviso', aviso: 'Diga o tema depois do /radar. Ex.: /radar vídeos curtos sobre Ester 4:14' } }];
  return [{ json: { ...base, rota: 'pedido', modo: 'radar', pedido: radar[1].trim(), dica: '' } }];
}

// Texto livre ou comando de estilo: cria a referência original sem precisar anexar foto.
// A aprovação para publicação continua exclusivamente no bloco de callbacks acima.
const comandoVisual=t.match(/^\/(foto|anime|desenho|realista|ilustrado|aquarela|quadrinhos|3d|2d)(?:@\w+)?(?:\s+|$)([\s\S]*)$/i);
const pedidoComum=t.match(/^\/(imagem|video|vídeo)(?:@\w+)?\s+([\s\S]*)$/i);
const literal=String(pedidoComum?pedidoComum[2]:t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const querEstilo=/\b(anime|manga|3d|2d|desenho|cartoon|aquarela|quadrinhos?|realista|ilustrad[oa]|ilustracao|animacao)\b/.test(literal);
const explicitoTradicional=/\b(?:video|modo|estilo)\s+(?:tradicional|classico)\b|\b(?:sem|nao use|nao quero)\s+(?:desenho|anime|animacao|personagens?)\b/.test(literal);
if(comandoVisual||((!t.startsWith('/')||pedidoComum)&&querEstilo&&!explicitoTradicional)){
 const pedido=String(comandoVisual?comandoVisual[2]:pedidoComum?pedidoComum[2]:t).trim();
 if(pedido.length<5)return [{json:{...base,rota:'aviso',aviso:'Escreva o tema junto com o estilo. Ex.: /desenho 20 segundos sobre Ester 4:14.'}}];
 const tipo=comandoVisual?.[1].toLowerCase()==='foto'||pedidoComum?.[1].toLowerCase()==='imagem'?'foto':'video';
 const estilo=styleFor((comandoVisual?comandoVisual[1]+' ':'')+pedido,false);
 const dur=Number(pedido.toLowerCase().match(/(\d+)\s*(?:segundos|s\b)/)?.[1]||18);
 return [{json:{...base,rota:'visual',pedido:pedido.slice(0,2000),tipo,estilo,segundos:Math.max(12,Math.min(24,dur))}}];
}

// Pedido normal: com ou sem /video, /imagem, /lote no começo.
let dica = '';
const cmd = t.match(/^\/(imagem|video|vídeo|lote)(?:@\w+)?\s*([\s\S]*)$/i);
if (cmd) { dica = cmd[1].toLowerCase().replace('í', 'i'); t = cmd[2].trim(); }
else if (t.startsWith('/')) return [{ json: { ...base, rota: 'ajuda' } }];
if (t.length < 8) return [{ json: { ...base, rota: 'aviso', aviso: 'Escreva o que você quer criar. Ex.: Crie um vídeo de 20 segundos sobre Ester 4:14 para Reels e Feed.' } }];
return [{ json: { ...base, rota: 'pedido', modo: 'criar', pedido: t.slice(0, 4000), dica } }];
