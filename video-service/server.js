// Serviço de vídeo da ABRASUAMENTE. Fica só na rede interna do Easypanel (sem domínio público).
// POST /render  {texto, palavras:[{t,ini}], audio_b64, titulo, referencia, paleta, musica, volume_musica, semente}
// GET  /saude
'use strict';
const http = require('http');
const { renderizar } = require('./render');
// Escuta na porta 80 (a que o n8n chama) e também na 3000.
const PORTAS = [...new Set([80, 3000, Number(process.env.PORT) || 3000])];
const CHAVE = process.env.CHAVE || ''; // opcional: se definida, o n8n manda no cabeçalho x-chave
let fila = Promise.resolve();

const app = (req, res) => {
  if (req.method === 'GET' && req.url === '/saude') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end('{"ok":true}'); }
  if (req.method !== 'POST' || req.url !== '/render') { res.writeHead(404); return res.end(); }
  if (CHAVE && req.headers['x-chave'] !== CHAVE) { res.writeHead(401); return res.end('{"erro":"chave"}'); }
  const partes = []; let tam = 0;
  req.on('data', (d) => { tam += d.length; if (tam > 30 * 1024 * 1024) { req.destroy(); } else partes.push(d); });
  req.on('end', () => {
    let pedido;
    try { pedido = JSON.parse(Buffer.concat(partes).toString('utf8')); } catch (e) { res.writeHead(400, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ erro: 'JSON inválido' })); }
    const t0 = Date.now();
    fila = fila.then(() => renderizar(pedido)).then((r) => {
      res.writeHead(200, { 'content-type': 'video/mp4', 'content-length': r.mp4.length, 'x-duracao': String(r.duracao), 'x-voz': r.fonteVoz, 'x-erro-reserva': encodeURIComponent(r.erroReserva || ''), 'x-tempo-ms': String(Date.now() - t0) });
      res.end(r.mp4);
    }, (e) => {
      res.writeHead(500, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ erro: String(e && e.message || e).slice(0, 800) }));
    });
  });
};
for (const p of PORTAS) {
  const srv = http.createServer(app);
  srv.on('error', (e) => console.log('não abriu a porta ' + p + ': ' + e.code));
  srv.listen(p, () => console.log('abrasuamente-video na porta ' + p));
}
