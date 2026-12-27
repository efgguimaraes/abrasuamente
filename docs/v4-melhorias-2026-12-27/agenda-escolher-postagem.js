// Nó: Agenda | escolher postagem
// Agenda: 3 vídeos por dia em cada rede (manhã, tarde e noite), espaçados, sem rajadas.
// Plano de crescimento de 27/12: gancho no 1º segundo, vídeos de 8 a 15 s, séries fixas.
// Nichos: mensagens evangélicas e motivacionais.
// "h" é a hora em que o vídeo começa a ser criado; com a publicação automática ligada, ele sai uns 5 minutos depois.
// Com /auto pausar, chega a prévia para aprovar, como antes.
// PARA SUBIR PARA 6 OU 9 POR DIA: acrescente horários nas listas abaixo (deixe pelo menos 1h30 entre eles)
// e o mesmo horário no nó "Agenda | horários de postagem".
// Cada horário tem uma série por dia da semana (0 = domingo ... 6 = sábado).
const SERIES = {
  versiculo: { tema: 'Versículo do dia', angulo: 'um versículo com aplicação prática em uma frase, feito para salvar e mandar para alguém' },
  oracao: { tema: 'Oração de 15 segundos', angulo: 'uma oração curta, em primeira pessoa, para a pessoa repetir junto' },
  recomeco: { tema: 'Segunda do recomeço', angulo: 'motivação cristã para recomeçar a semana com fé e coragem' },
  boanoite: { tema: 'Boa noite com Deus', angulo: 'entregar o dia a Deus e descansar em paz' },
  motivacao: { tema: 'Motivação com fé', angulo: 'frase motivacional forte para quem está cansado ou pensando em desistir, firmada num versículo, sem prometer cura ou riqueza' },
  forca: { tema: 'Força para a tarde', angulo: 'ânimo para quem está no meio do dia, cansado no trabalho ou em casa, com um versículo de força' }
};
const AGENDA = {
  instagram: [
    { h: '06:55', dias: ['versiculo', 'recomeco', 'versiculo', 'oracao', 'versiculo', 'motivacao', 'versiculo'] },
    { h: '11:55', dias: ['oracao', 'forca', 'motivacao', 'forca', 'oracao', 'forca', 'motivacao'] },
    { h: '19:55', dias: ['boanoite', 'boanoite', 'oracao', 'boanoite', 'motivacao', 'boanoite', 'boanoite'] }
  ],
  facebook: [
    { h: '07:25', dias: ['oracao', 'recomeco', 'oracao', 'versiculo', 'oracao', 'versiculo', 'oracao'] },
    { h: '12:25', dias: ['motivacao', 'oracao', 'forca', 'motivacao', 'forca', 'oracao', 'forca'] },
    { h: '20:55', dias: ['boanoite', 'motivacao', 'boanoite', 'boanoite', 'boanoite', 'motivacao', 'boanoite'] }
  ]
};
const CHAT = '756796238';
const store = $getWorkflowStaticData('global');
if (store.agendaPausada) return [];
const now = Date.now();
const sp = new Date(new Date(now).toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
const minutos = sp.getHours() * 60 + sp.getMinutes();
// Escolhe a postagem (de qualquer rede) cujo horário está mais perto de agora.
let rede = null, idx = 0, menor = 1e9;
for (const [r, lista] of Object.entries(AGENDA)) lista.forEach((it, i) => { const [hh, mm] = it.h.split(':').map(Number); const dif = Math.abs(hh * 60 + mm - minutos); if (dif < menor) { menor = dif; idx = i; rede = r; } });
if (menor > 7) return [];
const slot = AGENDA[rede][idx];
const s = { h: slot.h, formato: 'video', ...SERIES[slot.dias[sp.getDay()]] };
const dia = sp.toISOString().slice(0, 10);
const feitos = store.agendaFeitos ?? (store.agendaFeitos = {});
const chave = dia + '#' + rede + '#' + idx;
if (feitos[chave]) return [];
feitos[chave] = now;
for (const k of Object.keys(feitos)) if (feitos[k] < now - 3 * 86400000) delete feitos[k];
const usados = (store.agendaVersiculos ?? {})[rede + '|' + s.tema] || [];
const formatoTxt = 'um Reels vertical 9:16 de 8 a 15 segundos (narração de 20 a 35 palavras), que começa com um gancho forte de até 8 palavras no 1º segundo';
const nomeRede = rede === 'instagram' ? 'Instagram' : 'Facebook';
const pedido = 'Postagem agendada para o ' + nomeRede + ' (' + (idx + 1) + '/' + AGENDA[rede].length + '), série "' + s.tema + '", programada para ' + s.h + '. Só para o ' + nomeRede + ', no nicho dele. Tema: ' + s.tema + '. Crie ' + formatoTxt + ', com foco em ' + s.angulo + '. Escolha um versículo que combine' + (usados.length ? ' e que não seja nenhum destes, já usados nos últimos dias: ' + usados.join(', ') : '') + '. Termine com um convite curto para mandar o vídeo para quem precisa ouvir isso e para seguir o perfil. Objetivo: passar de 1.000 visualizações e ganhar seguidores.';
const hora = new Date(now).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
return [{ json: { chat: CHAT, inicio: now, hora, rota: 'pedido', modo: 'agenda', pedido, dica: s.formato, agenda: { rede, n: idx + 1, total: AGENDA[rede].length, h: s.h, tema: s.tema } } }];
