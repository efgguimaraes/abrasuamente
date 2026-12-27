// Nó: Story | resumo
// Informa no Telegram quantos Stories saíram.
const p = $('Story | preparar').first().json;
const ex = (n) => { try { return $(n).isExecuted; } catch (e) { return false; } };
const j = (n) => { try { return $(n).last().json; } catch (e) { return {}; } };
const ok = (r) => !!(r && (r.id || r.post_id || r.success === true));
const res = [1, 2].map(k => { const a = ex('Story ' + k + ' | publicar') ? j('Story ' + k + ' | publicar') : {}; const b = ex('Story ' + k + ' | publicar de novo') ? j('Story ' + k + ' | publicar de novo') : {}; const fim = ok(a) ? a : b; const e = (ok(fim) ? null : (b.error || a.error)); return { ok: ok(a) || ok(b), erro: e ? String(e.message || JSON.stringify(e)).slice(0, 140) : '' }; });
const rede = p.rede === 'instagram' ? 'Instagram' : 'Facebook';
const n = res.filter(r => r.ok).length;
const L = ['📲 Stories no ' + rede + ' (#' + p.ref + '): ' + n + ' de 2 publicados.'];
if (res[0].ok) L.push('• Story com o vídeo do Reels: publicado.'); else L.push('• Story com o vídeo do Reels: não saiu' + (res[0].erro ? ' (' + res[0].erro + ')' : '') + '.');
if (res[1].ok) L.push('• Story com o convite para responder: publicado.'); else L.push('• Story com o convite: não saiu' + (res[1].erro ? ' (' + res[1].erro + ')' : '') + '.');
if (n < 2) L.push('Não vou tentar de novo sozinho.');
return [{ json: { chat_id: p.chat_id, text: L.join('\n') } }];