// Nó: Resumo | período
// Dia anterior no horário de Brasília (UTC-3).
const agora = Date.now();
const sp = new Date(agora - 3 * 3600000);
const ini = Date.UTC(sp.getUTCFullYear(), sp.getUTCMonth(), sp.getUTCDate()) + 3 * 3600000 - 86400000;
const fim = ini + 86400000;
const dia = new Date(ini - 3 * 3600000).toISOString().slice(0, 10).split('-').reverse().join('/');
return [{ json: { chat_id: '756796238', desde: Math.floor(ini / 1000), ate: Math.floor(fim / 1000), iniMs: ini, fimMs: fim, dia } }];