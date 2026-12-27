// Agenda: 2 vídeos por dia em cada rede, espaçados (manhã e noite), sem rajadas.
// Plano de crescimento de 27/12: gancho no 1º segundo, vídeos de 8 a 15 s, séries fixas.
// Nichos: mensagens evangélicas e motivacionais.
// "h" é o horário da postagem; a prévia chega 1 hora antes, para dar tempo de aprovar.
// Os horários das prévias (6:00, 6:30, 19:00 e 20:00) já existem no nó de agenda; os outros horários daquele nó não geram nada.
// Cada horário tem uma série por dia da semana (0 = domingo ... 6 = sábado).
const SERIES = {
  versiculo: { tema: 'Versículo do dia', angulo: 'um versículo com aplicação prática em uma frase, feito para salvar e mandar para alguém' },
  oracao: { tema: 'Oração de 15 segundos', angulo: 'uma oração curta, em primeira pessoa, para a pessoa repetir junto' },
  recomeco: { tema: 'Segunda do recomeço', angulo: 'motivação cristã para recomeçar a semana com fé e coragem' },
  boanoite: { tema: 'Boa noite com Deus', angulo: 'entregar o dia a Deus e descansar em paz' },
  motivacao: { tema: 'Motivação com fé', angulo: 'frase motivacional forte para quem está cansado ou pensando em desistir, firmada num versículo, sem prometer cura ou riqueza' }
};
const AGENDA = {
  instagram: [
    { h: '07:00', dias: ['versiculo', 'recomeco', 'oracao', 'versiculo', 'motivacao', 'oracao', 'versiculo'] },
    { h: '20:00', dias: ['boanoite', 'motivacao', 'boanoite', 'oracao', 'boanoite', 'motivacao', 'boanoite'] }
  ],
  facebook: [
    { h: '07:30', dias: ['oracao', 'recomeco', 'versiculo', 'oracao', 'versiculo', 'motivacao', 'oracao'] },
    { h: '21:00', dias: ['boanoite', 'boanoite', 'motivacao', 'boanoite', 'oracao', 'boanoite', 'motivacao'] }
  ]
};
const CHAT = '756796238';
const store = $getWorkflowStaticData('global');
if (store.agendaPausada) return [];
const now = Date.now();
const sp = new Date(new Date(now).toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
const minutos = sp.getHours() * 60 + sp.getMinutes();
// Escolhe a postagem (de qualquer rede) cuja prévia, 1 hora antes, está mais perto de agora.
let rede = null, idx = 0, menor = 1e9;
for (const [r, lista] of Object.entries(AGENDA)) lista.forEach((it, i) => { const [hh, mm] = it.h.split(':').map(Number); const dif = Math.abs(hh * 60 + mm - 60 - minutos); if (dif < menor) { menor = dif; idx = i; rede = r; } });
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
const pedido = 'Postagem agendada para o ' + nomeRede + ' (' + (idx + 1) + '/2), série "' + s.tema + '", programada para ' + s.h + '. Só para o ' + nomeRede + ', no nicho dele. Tema: ' + s.tema + '. Crie ' + formatoTxt + ', com foco em ' + s.angulo + '. Escolha um versículo que combine' + (usados.length ? ' e que não seja nenhum destes, já usados nos últimos dias: ' + usados.join(', ') : '') + '. Termine com um convite curto para mandar o vídeo para quem precisa ouvir isso e para seguir o perfil. Objetivo: passar de 1.000 visualizações e ganhar seguidores.';
const hora = new Date(now).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
return [{ json: { chat: CHAT, inicio: now, hora, rota: 'pedido', modo: 'agenda', pedido, dica: s.formato, agenda: { rede, n: idx + 1, h: s.h, tema: s.tema } } }];
