// Nó: Story 2 | anexar
const r = $input.first().json;
const p = $('Story 2 | pedido').first().json;
const id = r.id || r.video_id || '';
const up = p.rede === 'instagram' ? (id ? 'https://rupload.facebook.com/ig-api-upload/v27.0/' + id : '') : (r.upload_url || '');
const urlPublicar = p.rede === 'instagram' ? 'https://graph.facebook.com/v27.0/17841449862830790/media_publish' : 'https://graph.facebook.com/v27.0/520839464607231/video_stories';
const corpoPublicar = p.rede === 'instagram' ? { creation_id: id, access_token: p.token } : { upload_phase: 'finish', video_id: id, access_token: p.token };
const bin = $('Story 2 | vídeo do convite').first().binary;
return [{ json: { rede: p.rede, token: p.token, id, uploadUrl: up || 'https://graph.facebook.com/sem-sessao', urlPublicar, corpoPublicar, erroCriar: r.error ? String(r.error.message || JSON.stringify(r.error)).slice(0, 160) : '' }, binary: bin }];