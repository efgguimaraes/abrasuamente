// Nó: Resumo | montar
// Monta o resumo do dia anterior para o Telegram. Só lê os números; nada é publicado.
const per = $('Resumo | período').first().json;
const j = (n) => { try { return $(n).first().json || {}; } catch (e) { return {}; } };
const noDia = (t) => { const x = Date.parse(t || ''); return x >= per.iniMs && x < per.fimMs; };
const corta = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 60);
const L = ['📊 Abrasuamente | Resumo de ' + per.dia];
let erroIg = '';
const igI = j('Resumo | Instagram com números'), igB = j('Resumo | Instagram básico');
let ig = Array.isArray(igI.data) ? igI.data : null;
const comNumeros = !!ig;
if (!ig) { erroIg = igI.error ? String(igI.error.message || '').slice(0, 120) : ''; ig = Array.isArray(igB.data) ? igB.data : []; }
ig = ig.filter(m => noDia(m.timestamp));
const met = (m, k) => { const x = (m.insights && m.insights.data || []).find(i => i.name === k); return x ? Number((x.values && x.values[0] && x.values[0].value) ?? x.total_value?.value ?? 0) : null; };
let totV = 0, totA = 0, totC = 0;
L.push('');
L.push('Instagram: ' + ig.length + ' post(s)');
ig.sort((a, b) => (met(b, 'views') || 0) - (met(a, 'views') || 0)).forEach(m => {
  const v = met(m, 'views'), a = met(m, 'reach'), s = met(m, 'shares'), sv = met(m, 'saved');
  totV += v || 0; totA += a || 0; totC += m.like_count || 0;
  L.push('• ' + (m.media_product_type === 'STORY' ? 'Story' : 'Reels') + ': ' + corta(m.caption) + ' | ' + (v != null ? v + ' visualizações · ' : '') + (a != null ? a + ' alcance · ' : '') + (m.like_count || 0) + ' curtidas · ' + (m.comments_count || 0) + ' comentários' + (s != null ? ' · ' + s + ' envios' : '') + (sv != null ? ' · ' + sv + ' salvos' : ''));
});
if (ig.length && comNumeros) L.push('Total Instagram: ' + totV + ' visualizações, ' + totA + ' alcance, ' + totC + ' curtidas.');
if (!comNumeros) L.push('(A chave da Meta não liberou visualizações e alcance do Instagram' + (erroIg ? ': ' + erroIg : '') + '. Mostrei curtidas e comentários.)');
const fp = j('Resumo | Facebook posts'), fv = j('Resumo | Facebook vídeos');
const posts = Array.isArray(fp.data) ? fp.data.filter(p => noDia(p.created_time)) : [];
const views = {}; (Array.isArray(fv.data) ? fv.data : []).forEach(v => { if (v.views != null) views[String(v.id)] = v.views; });
L.push('');
L.push('Facebook: ' + posts.length + ' post(s)');
let fTot = 0, fRe = 0;
posts.forEach(p => {
  const re = p.reactions?.summary?.total_count || 0, co = p.comments?.summary?.total_count || 0, sh = p.shares?.count || 0;
  const vid = String(p.id).split('_')[1]; const v = views[vid];
  if (v != null) fTot += v; fRe += re;
  L.push('• ' + corta(p.message) + ' | ' + (v != null ? v + ' visualizações · ' : '') + re + ' reações · ' + co + ' comentários · ' + sh + ' compartilhamentos');
});
if (fp.error) L.push('(Não consegui ler os posts do Facebook: ' + String(fp.error.message || '').slice(0, 120) + ')');
if (posts.length) L.push('Total Facebook: ' + (fTot ? fTot + ' visualizações, ' : '') + fRe + ' reações.');
const melhor = ig.slice().sort((a, b) => (met(b, 'views') || 0) - (met(a, 'views') || 0))[0];
if (melhor && met(melhor, 'views') != null) L.push('', '🏆 Melhor do dia: ' + corta(melhor.caption) + ' (' + met(melhor, 'views') + ' visualizações) ' + (melhor.permalink || ''));
L.push('', 'Meta: passar de 1.000 visualizações num vídeo.');
return [{ json: { chat_id: per.chat_id, text: L.join('\n').slice(0, 4000) } }];