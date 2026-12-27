// Nó: Referências | filtrar e montar criação
// Filtra os vídeos achados, escreve o andamento e monta o pedido de criação.
const b = $('Entendimento | ler').first().json;
const sep = $('YouTube | separar ids').first().json;
const r = $input.first().json;
const e = b.entendimento;
const seg = (iso) => { const m = String(iso || '').match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/); if (!m) return 0; return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0); };
let vids = (Array.isArray(r.items) ? r.items : []).map(v => {
  const d = seg(v.contentDetails?.duration);
  return {
    id: v.id, titulo: v.snippet?.title || '', canal: v.snippet?.channelTitle || '',
    publicado: String(v.snippet?.publishedAt || '').slice(0, 10),
    views: +(v.statistics?.viewCount || 0), likes: +(v.statistics?.likeCount || 0), comentarios: +(v.statistics?.commentCount || 0),
    duracao: d, descricao: String(v.snippet?.description || '').replace(/\s+/g, ' ').slice(0, 160),
    url: d && d <= 180 ? 'https://www.youtube.com/shorts/' + v.id : 'https://www.youtube.com/watch?v=' + v.id
  };
});
const total = vids.length;
if (b.yt.duracao === 'short') { const curtos = vids.filter(v => v.duracao && v.duracao <= 180); if (curtos.length >= 3) vids = curtos; }
const agora = Date.now();
vids.forEach(v => {
  const dias = Math.max(1, (agora - Date.parse(v.publicado || '2000-01-01')) / 86400000);
  const eng = v.views ? (v.likes + 2 * v.comentarios) / v.views : 0;
  v.nota = Math.log10(v.views + 10) + Math.min(eng * 20, 2) + (dias < 120 ? 0.7 : dias < 365 ? 0.3 : 0);
});
vids.sort((a, c) => c.nota - a.nota);
const cand = vids.slice(0, 8);
const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mi' : n >= 1e3 ? Math.round(n / 1e3) + ' mil' : String(n);

let motivo = '';
if (sep.erro) {
  const m = sep.erro.toLowerCase();
  if (m.includes('quota')) motivo = 'a cota grátis do YouTube de hoje acabou';
  else if (m.includes('credential') || m.includes('api key') || m.includes('apikey') || m.includes('403') || m.includes('400') || m.includes('key')) motivo = 'falta configurar a chave do YouTube no n8n';
  else motivo = 'o YouTube não respondeu (' + sep.erro.slice(0, 120) + ')';
}
let andamento = '';
if (b.modo !== 'agenda') {
  if (motivo) andamento = 'A busca no YouTube não funcionou: ' + motivo + '. Vou criar só com o seu pedido.';
  else if (!cand.length) andamento = 'Não achei vídeos parecidos com "' + b.yt.q + '". Vou criar só com o seu pedido.';
  else andamento = 'Achei ' + total + ' vídeos parecidos; ' + cand.length + ' têm o formato do pedido (o mais visto tem ' + fmt(Math.max(...cand.map(v => v.views))) + ' visualizações). Agora vou escolher os que se encaixam e escrever o conteúdo.';
}

const redes = e.redes;
const nichos = redes.map(rd => '- ' + (rd === 'instagram' ? 'Instagram ' : 'Facebook ') + b.nichos[rd].perfil + ': nicho "' + b.nichos[rd].nicho + '"; público: ' + b.nichos[rd].publico + '; chamada que funciona: ' + b.nichos[rd].chamada + '.').join('\n');
const listaVids = cand.map(v => JSON.stringify({ id: v.id, titulo: v.titulo, canal: v.canal, views: v.views, curtidas: v.likes, comentarios: v.comentarios, duracao_s: v.duracao, publicado: v.publicado, descricao: v.descricao })).join('\n');
const radar = b.modo === 'radar';
const sistema = [
  'Você é o roteirista e estrategista da ABRASUAMENTE, páginas evangélicas cristãs em português do Brasil.',
  'Objetivo das postagens: captar público, ou seja, atrair seguidores novos e contatos em cada rede.',
  'Cada rede tem nicho e público próprios, e o texto de cada uma deve falar com aquele público:',
  nichos,
  'REGRAS QUE NÃO PODEM SER QUEBRADAS:',
  '1. Faça exatamente o que o dono pediu: mesma duração, mesmos formatos, mesma abertura, mesma narração, mesmas cenas e mesmo final. Não troque nem acrescente exigências.',
  '2. Textos entre aspas no pedido entram LITERALMENTE, sem mudar uma letra, onde ele indicou.',
  '3. Não invente versículos nem citações; use a referência bíblica exatamente como ele deu. Quando você escolher um versículo, cite livro, capítulo e versículo corretos.',
  '4. Referências do YouTube: escolha da lista só as que realmente se encaixam no pedido (0 a 3), pelo id. Use só como inspiração de formato, gancho, ritmo ou enquadramento. Nunca copie texto, áudio, imagem ou roteiro. Não invente vídeos.',
  '5. Para captar público: gancho forte nos 2 primeiros segundos ou na primeira linha; uma chamada natural no fim, de acordo com o nicho de cada rede. Evite isca de engajamento ("comente SIM", "compartilhe se você ama Deus"), porque as redes diminuem o alcance disso; prefira uma pergunta verdadeira ou um convite para seguir.',
  '6. Sem promessas de cura ou prosperidade, sem música com direitos autorais (descreva só o estilo), sem logotipo de terceiros.',
  '7. Para vídeo, quando o pedido não disser outra duração: Reels de 8 a 15 segundos, com narração de 20 a 35 palavras no total. Nichos: mensagens evangélicas e motivacionais.',
  '8. O vídeo abre com o "gancho_video": uma frase de até 8 palavras, falada e escrita na tela já no 1º segundo, que pare a rolagem (ex.: "Se você está cansado, ouça isto."). A narração da primeira cena começa exatamente com essa frase. Nada de "Olá" ou apresentação no começo.',
  '9. Legenda: a primeira linha repete o gancho; no fim, um convite natural para mandar para alguém que precisa ouvir isso e para seguir o perfil; de 3 a 5 hashtags.'
].join('\n');
const formatoSaida = radar
  ? 'Responda só com JSON: {"referencias":[{"id":"...","por_que_funciona":"...","o_que_aproveitar":"..."}],"padroes":["o que se repete nos vídeos que vão bem"],"ideias":[{"rede":"instagram|facebook","ideia":"...","gancho":"primeira frase"}]} com 3 ideias por rede pedida.'
  : 'Responda só com JSON: {"titulo":"...","gancho_video":"frase de até 8 palavras que abre o vídeo","referencias":[{"id":"...","por_que_encaixa":"...","o_que_aproveitar":"..."}],"roteiro":[{"tempo":"0-3 s","cena":"o que aparece","texto_na_tela":"...","narracao":"..."}],"texto_final":"...","referencia_biblica":"...","trilha":"estilo de música sugerido","prompt_visual":"descrição em português para gerar as imagens ou cenas numa ferramenta de IA","formatos":[{"formato":"Reels 9:16","ajuste":"..."}],"redes":{' + redes.map(rd => '"' + rd + '":{"gancho":"...","legenda":"...","chamada":"...","hashtags":["..."]}').join(',') + '},"checagem":["como cada exigência do pedido foi cumprida"]}. Para imagem, o roteiro descreve a arte (camadas, texto e posição) em vez de tempos. Legendas de redes diferentes têm de ser diferentes de verdade, cada uma no nicho da sua rede.';
let usuario = (b.modo === 'ajuste' ? 'PEDIDO ORIGINAL:\n' + b.pedido + '\n\nAJUSTE QUE ELE PEDIU AGORA (manda sobre o original):\n' + b.ajuste : 'PEDIDO DO DONO:\n' + b.pedido)
  + '\n\nCOMO O PEDIDO FOI ENTENDIDO:\n' + JSON.stringify(e)
  + (b.citacoes.length ? '\n\nTEXTOS ENTRE ASPAS (literais):\n' + b.citacoes.map(c => '- ' + c).join('\n') : '')
  + '\n\nVÍDEOS PARECIDOS DO YOUTUBE (busca "' + b.yt.q + '"):\n' + (listaVids || '(nenhum)')
  + '\n\n' + formatoSaida;
const corpo = {
  model: 'openai/gpt-oss-120b', temperature: 0.6, reasoning_effort: 'low', max_completion_tokens: 3500,
  response_format: { type: 'json_object' },
  messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }]
};
return [{ json: { andamento, candidatos: cand, totalAchados: total, motivoBusca: motivo, corpo } }];
