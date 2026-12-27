// Nó: Story 2 | pedido
const p = $input.first().json;
const tk = $('Meta | conferir Página').first().json.access_token || '';
const rede = p.rede;
return [{ json: { ...p, token: tk,
  urlCriar: rede === 'instagram' ? 'https://graph.facebook.com/v27.0/17841449862830790/media' : 'https://graph.facebook.com/v27.0/520839464607231/video_stories',
  corpoCriar: rede === 'instagram' ? { media_type: 'STORIES', upload_type: 'resumable', access_token: tk } : { upload_phase: 'start', access_token: tk } } }];