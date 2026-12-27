// Nó: Resposta rápida
// Botões, ajuda e avisos. Nada aqui publica.
const d = $input.first().json;
if (d.rota === 'visual') return []; // A nova rota recebe separadamente.
const store = $getWorkflowStaticData('global');
const drafts = store.abrDrafts ?? (store.abrDrafts = {});
const send = (text) => [{ json: { chat_id: d.chat, text } }];
if (d.rota === 'botao') {
  const z = drafts[d.ref];
  if (!z || z.chat !== d.chat) return send('Essa prévia expirou. Envie o pedido de novo para gerar outra.');
  if (z.status !== 'pending' && z.status !== 'adjust') return send('A prévia #' + d.ref + ' já foi respondida antes. Nada mudou e nada foi publicado.');
  if (d.decisao === 'approve') {
    z.status = 'approved';
    return send('✅ Prévia #' + d.ref + ' aprovada. Essa prévia é de antes do vídeo automático, então não gerei o MP4. Peça o conteúdo de novo para receber o vídeo com o botão Publicar.');
  }
  if (d.decisao === 'adjust') {
    z.status = 'adjust';
    z.ajusteAte = Date.now() + 30 * 60000;
    return send('🔴 Certo. Escreva numa mensagem o que quer mudar na prévia #' + d.ref + '. Pode ser direto, como "troque a abertura por..." ou "legenda do Instagram mais curta". Vale pelos próximos 30 minutos.');
  }
  return [];
}
if (d.rota === 'aviso') return send(d.aviso);
if (d.rota === 'agenda') {
  if (d.acao === 'pausar') { store.agendaPausada = true; return send('⏸️ Agenda pausada. Nenhuma postagem agendada será criada até você mandar /agenda ligar.'); }
  if (d.acao === 'ligar') { store.agendaPausada = false; return send('▶️ Agenda ligada. A próxima prévia chega 1 hora antes do horário da postagem.'); }
  // Se mudar os horários no nó "Agenda | escolher postagem", atualize esta lista também.
  return send([
    'Agenda da Abrasuamente (' + (store.agendaPausada ? 'pausada' : 'ligada') + ') · publicação automática ' + (store.autoPublicar === false ? 'pausada' : 'ligada'),
    '3 Reels por dia em cada rede, com gancho no 1º segundo e vídeos de 8 a 15 s. Depois de cada Reels saem 2 Stories na mesma rede.',
    '',
    'Instagram: 07:00 manhã · 12:00 tarde · 20:00 noite',
    'Facebook: 07:30 manhã · 12:30 tarde · 21:00 noite',
    'Séries: Versículo do dia, Oração de 15 segundos, Segunda do recomeço, Força para a tarde, Motivação com fé, Boa noite com Deus.',
    'Às 8:00 chega o resumo com os números do dia anterior.',
    '',
    '/agenda pausar  para parar tudo · /agenda ligar  para voltar',
    '/auto pausar  para voltar a aprovar cada post · /auto ligar  para publicar sozinho'
  ].join('\n'));
}
return send([
  'Abrasuamente | Como pedir',
  '',
  'Escreva o pedido do jeito que quiser, com ou sem comando. Exemplo:',
  'Crie um vídeo de 20 segundos inspirado em Ester 4:14. Abra com a pergunta "...". Use esta narração: "...". Legendas diferentes para Facebook e Instagram.',
  '',
  'O que eu faço:',
  '1. Mostro como entendi o pedido.',
  '2. Busco no YouTube vídeos parecidos e escolho os que se encaixam.',
  '3. Escrevo roteiro, textos de tela, narração e legendas seguindo o que você pediu. Textos entre aspas entram exatamente como você escreveu.',
  '4. Mando a prévia para você aprovar ou pedir ajuste.',
  '5. Ao aprovar, crio o vídeo e mando para você conferir e publicar.',
  '',
  'Outros comandos:',
  '/radar TEMA  mostra vídeos em alta sobre o tema e ideias de pauta.',
  '/agenda  mostra os horários de cada rede (/agenda pausar ou /agenda ligar).',
  '/auto  mostra se a publicação automática da agenda está ligada (/auto pausar ou /auto ligar).',
  '/ajuda  mostra esta mensagem.',
  '',
  'Depois que você aprova, eu crio o vídeo MP4 e mando aqui com os botões Publicar e Não publicar. Só publico no Instagram e no Facebook da Abrasuamente quando você tocar em Publicar.'
].join('\n'));
