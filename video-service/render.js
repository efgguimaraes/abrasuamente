// Monta o vídeo vertical 720x1280 com ffmpeg: fundo em movimento, legenda palavra por palavra,
// narração (MP3 vinda do n8n) e trilha instrumental gerada aqui.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { gerar } = require('./musica');

const W = 720, H = 1280, FPS = 30, ATRASO = 0.4, ATRASO_GANCHO = 0.1, MAX_SEG = 89;
const FONTES = path.join(__dirname, 'fonts');
// Paletas escuras e quentes, no estilo das referências (cores em hex RGB).
const PALETAS = [
  ['120c0a', '3a2216', '0d0d14'],
  ['0b1020', '23305a', '0a0a12'],
  ['140a18', '3d1f45', '0b0a10'],
  ['0a1412', '1f4038', '090c0c'],
  ['181008', '5a3a12', '0c0a08'],
  ['10121a', '3b3f5c', '0a0a0e'],
];

function run(cmd, args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; if (err.length > 20000) err = err.slice(-20000); });
    const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('tempo esgotado no ' + cmd)); }, timeoutMs);
    p.on('close', (code) => { clearTimeout(t); code === 0 ? resolve(out) : reject(new Error(cmd + ' saiu com ' + code + ': ' + err.slice(-600))); });
  });
}

// Divide o texto em frases (para a voz de reserva marcar o tempo de cada uma).
function dividirFrases(texto) {
  return String(texto || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).filter(Boolean);
}

// Voz de reserva: Piper, aqui no servidor. Devolve o arquivo e os tempos das palavras.
async function vozReserva(texto, dir) {
  const frasesTxt = dividirFrases(texto);
  if (!frasesTxt.length) return null;
  const arq = path.join(dir, 'piper.wav');
  const out = await new Promise((resolve, reject) => {
    const p = spawn(process.env.PIPER_PYTHON || 'python3', [path.join(__dirname, 'piper_voz.py'), arq], { stdio: ['pipe', 'pipe', 'pipe'] });
    let o = '', e = '';
    p.stdout.on('data', (d) => { o += d; }); p.stderr.on('data', (d) => { e += d; });
    const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('voz de reserva demorou demais')); }, 90000);
    p.on('close', (c) => { clearTimeout(t); c === 0 ? resolve(o) : reject(new Error('voz de reserva falhou: ' + e.slice(-300))); });
    p.stdin.end(JSON.stringify({ frases: frasesTxt }));
  });
  const tempos = (JSON.parse(out.trim().split('\n').pop()).tempos) || [];
  if (!tempos.length || !fs.existsSync(arq)) return null;
  const palavras = [];
  frasesTxt.forEach((f, i) => {
    const tp = tempos[i]; if (!tp) return;
    const ws = f.split(' ').filter(Boolean);
    const pesos = ws.map((w) => w.length + 2);
    const soma = pesos.reduce((a, b) => a + b, 0);
    let acc = 0;
    ws.forEach((w, k) => { palavras.push({ t: w, ini: tp.ini + (tp.fim - tp.ini) * acc / soma }); acc += pesos[k]; });
  });
  return { arq, palavras };
}

async function duracao(arq) {
  const s = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq], 20000);
  return parseFloat(s) || 0;
}

const assTxt = (t) => String(t).replace(/\\/g, '').replace(/[{}]/g, '').replace(/\n/g, ' ');
const tempo = (s) => {
  s = Math.max(0, s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return h + ':' + String(m).padStart(2, '0') + ':' + x.toFixed(2).padStart(5, '0');
};

// Junta as palavras em frases curtas (até 4 palavras ou fim de frase).
function frases(pal) {
  const out = []; let cur = [];
  pal.forEach((p, i) => {
    cur.push(i);
    const txt = cur.map((k) => pal[k].t).join(' ');
    if (cur.length >= 4 || txt.length >= 22 || /[.!?;:,]$/.test(p.t)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
}

function montarAss({ palavras, total, referencia, titulo, ganchoN = 0, gancho = '' }) {
  const cab = [
    '[Script Info]', 'ScriptType: v4.00+', 'PlayResX: ' + W, 'PlayResY: ' + H, 'WrapStyle: 0', 'ScaledBorderAndShadow: yes', '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    'Style: Fala,Inter Display,68,&H00ECF1F5,&H00ECF1F5,&H00101010,&H96000000,-1,0,0,0,100,100,0,0,1,0,4,5,70,70,0,1',
    'Style: Topo,Inter Medium,34,&H00B9D3E6,&H00B9D3E6,&H00000000,&H64000000,0,0,0,0,100,100,2,0,1,0,2,8,60,60,96,1',
    'Style: Titulo,Inter Display,56,&H00ECF1F5,&H00ECF1F5,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,0,4,5,80,80,0,1',
    'Style: Gancho,Inter Display,82,&H00FFFFFF,&H00FFFFFF,&H00101010,&HB4000000,-1,0,0,0,100,100,0,0,1,2,5,5,60,60,0,1',
    'Style: Ref,Inter SemiBold,44,&H003CC8F5,&H003CC8F5,&H00000000,&H96000000,-1,0,0,0,100,100,1,0,1,0,3,2,60,60,230,1',
    '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ];
  const ev = [];
  // Gancho: frase grande no centro desde o primeiro quadro, enquanto a voz fala a primeira frase.
  // A marca "Abra Sua Mente" só entra depois do gancho, para não roubar o primeiro segundo.
  let fimGancho = 0;
  if (gancho && palavras.length) {
    fimGancho = ganchoN > 0 && palavras[ganchoN] ? palavras[ganchoN].ini : Math.min(total, 2.6);
    fimGancho = Math.max(1.6, Math.min(fimGancho, 5));
    ev.push('Dialogue: 2,' + tempo(0) + ',' + tempo(fimGancho) + ',Gancho,,0,0,0,,{\\pos(' + W / 2 + ',' + (ganchoN > 0 ? 600 : 380) + ')\\fad(0,150)}' + assTxt(gancho));
  }
  ev.push('Dialogue: 0,' + tempo(fimGancho) + ',' + tempo(total) + ',Topo,,0,0,0,,{\\fad(500,500)}Abra Sua Mente');
  if (referencia) ev.push('Dialogue: 0,' + tempo(Math.max(0, total - 6)) + ',' + tempo(total) + ',Ref,,0,0,0,,{\\fad(400,300)}' + assTxt(referencia));
  if (palavras.length) {
    const pular = gancho && ganchoN > 0 ? ganchoN : 0;
    for (const grupo0 of frases(palavras)) {
      const grupo = grupo0.filter((k) => k >= pular);
      if (!grupo.length) continue;
      grupo.forEach((k, j) => {
        const ini = palavras[k].ini;
        const fim = j < grupo.length - 1 ? palavras[grupo[j + 1]].ini : (palavras[grupo[grupo.length - 1] + 1] ? palavras[grupo[grupo.length - 1] + 1].ini : Math.min(total, palavras[k].ini + 1.2));
        const txt = grupo.map((g) => {
          const w = assTxt(palavras[g].t);
          if (g === k) return '{\\c&H3CC8F5&\\fscx108\\fscy108}' + w + '{\\c&HECF1F5&\\fscx100\\fscy100}';
          if (g > k) return '{\\alpha&H70&}' + w + '{\\alpha&H00&}';
          return w;
        }).join(' ');
        ev.push('Dialogue: 1,' + tempo(ini) + ',' + tempo(Math.max(ini + 0.08, fim)) + ',Fala,,0,0,0,,{\\pos(' + W / 2 + ',600)}' + txt);
      });
    }
  } else if (titulo) {
    ev.push('Dialogue: 1,' + tempo(0.3) + ',' + tempo(total) + ',Titulo,,0,0,0,,{\\fad(400,400)\\pos(' + W / 2 + ',600)}' + assTxt(titulo));
  }
  return cab.concat(ev).join('\n') + '\n';
}

// Tempos das palavras: usa as marcas da voz quando vierem; senão, distribui pelo tamanho das palavras.
function temposPalavras(palavrasIn, texto, durFala, atraso = ATRASO) {
  let pal = Array.isArray(palavrasIn) ? palavrasIn.filter((p) => p && String(p.t || '').trim()).map((p) => ({ t: String(p.t).trim(), ini: Number(p.ini) })) : [];
  if (pal.length && pal.every((p) => isFinite(p.ini))) return pal.map((p) => ({ t: p.t, ini: p.ini + atraso }));
  const ws = String(texto || '').split(/\s+/).filter(Boolean);
  if (!ws.length) return [];
  const pesos = ws.map((w) => w.length + 2 + (/[.!?]$/.test(w) ? 6 : /[,;:]$/.test(w) ? 3 : 0));
  const soma = pesos.reduce((a, b) => a + b, 0);
  const dur = durFala || Math.max(6, ws.length * 0.42);
  let acc = 0;
  return ws.map((w, i) => { const r = { t: w, ini: atraso + dur * acc / soma }; acc += pesos[i]; return r; });
}

async function renderizar(pedido) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'abr-'));
  try {
    let durFala = 0, temVoz = false, fonteVoz = 'nenhuma', palIn = pedido.palavras, erroReserva = '';
    let voz = path.join(dir, 'voz.audio');
    if (pedido.audio_b64) {
      try {
        fs.writeFileSync(voz, Buffer.from(pedido.audio_b64, 'base64'));
        durFala = await duracao(voz); temVoz = durFala > 0.3;
        if (temVoz) fonteVoz = pedido.fonte_voz || 'principal';
      } catch (e) { temVoz = false; }
    }
    // Se a voz principal não veio ou não serviu, entra a voz de reserva (Piper).
    if (!temVoz && pedido.voz_reserva !== false && pedido.texto) {
      try {
        const r = await vozReserva(pedido.texto, dir);
        if (r) { voz = r.arq; palIn = r.palavras; durFala = await duracao(voz); temVoz = durFala > 0.3; if (temVoz) fonteVoz = 'piper'; }
      } catch (e) { erroReserva = String(e.message || e).slice(0, 200); }
    }
    // Gancho: se o texto narrado começa com a frase do gancho, a voz entra quase sem pausa.
    const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
    const gancho = String(pedido.gancho || '').replace(/\s+/g, ' ').trim().slice(0, 90);
    let ganchoN = 0;
    if (gancho) {
      const g = norm(gancho), t = norm(pedido.texto);
      if (g.length && g.every((w, i) => t[i] === w)) ganchoN = String(gancho).split(/\s+/).filter(Boolean).length;
    }
    const atraso = gancho ? ATRASO_GANCHO : ATRASO;
    const palavras = temposPalavras(palIn, pedido.texto, temVoz ? durFala : 0, atraso);
    const ultima = palavras.length ? palavras[palavras.length - 1].ini + 1.0 : 0;
    let total = Math.max(temVoz ? durFala + atraso + 1.2 : 0, ultima + 1.2, 6);
    total = Math.min(MAX_SEG, Math.round(total * 100) / 100);
    const musica = pedido.musica !== false;
    const mus = path.join(dir, 'musica.wav');
    if (musica) fs.writeFileSync(mus, gerar(total + 0.5, Number(pedido.semente) || Date.now() % 100000));
    const ass = path.join(dir, 'legenda.ass');
    fs.writeFileSync(ass, montarAss({ palavras, total, referencia: pedido.referencia, titulo: pedido.titulo, gancho, ganchoN }));
    const pal = PALETAS[Math.abs(Number(pedido.paleta) || 0) % PALETAS.length];
    const saida = path.join(dir, 'video.mp4');
    const args = ['-hide_banner', '-loglevel', 'error', '-y',
      '-f', 'lavfi', '-i', 'gradients=s=' + W + 'x' + H + ':c0=0x' + pal[0] + ':c1=0x' + pal[1] + ':c2=0x' + pal[2] + ':nb_colors=3:speed=0.012:type=radial:duration=' + total + ':rate=' + FPS];
    let idx = 1, aVoz = -1, aMus = -1;
    if (temVoz) { args.push('-i', voz); aVoz = idx++; }
    if (musica) { args.push('-i', mus); aMus = idx++; }
    if (aVoz < 0 && aMus < 0) { args.push('-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo'); aMus = idx++; }
    const assEsc = ass.replace(/\\/g, '/').replace(/:/g, '\\:');
    let fc = '[0:v]vignette=angle=PI/4.5,noise=alls=3:allf=t,format=yuv420p,ass=' + assEsc + ':fontsdir=' + FONTES.replace(/:/g, '\\:') + '[v];';
    const vol = Math.max(0, Math.min(1, pedido.volume_musica == null ? 0.16 : Number(pedido.volume_musica)));
    if (aVoz >= 0 && musica) {
      fc += '[' + aVoz + ':a]aresample=44100,aformat=channel_layouts=stereo,adelay=' + Math.round(atraso * 1000) + '|' + Math.round(atraso * 1000) + ',apad[nv];';
      fc += '[' + aMus + ':a]aecho=0.8:0.6:90|180:0.25|0.15,lowpass=f=5500,volume=' + vol + ',afade=t=in:d=1.5,afade=t=out:st=' + Math.max(0, total - 2) + ':d=2[mu];';
      fc += '[nv][mu]amix=inputs=2:duration=longest:normalize=0,atrim=0:' + total + ',loudnorm=I=-14:TP=-1.5:LRA=11[a]';
    } else if (aVoz >= 0) {
      fc += '[' + aVoz + ':a]aresample=44100,aformat=channel_layouts=stereo,adelay=' + Math.round(atraso * 1000) + '|' + Math.round(atraso * 1000) + ',apad,atrim=0:' + total + ',loudnorm=I=-14:TP=-1.5:LRA=11[a]';
    } else {
      fc += '[' + aMus + ':a]aecho=0.8:0.6:90|180:0.25|0.15,lowpass=f=5500,afade=t=in:d=1.5,afade=t=out:st=' + Math.max(0, total - 2) + ':d=2,atrim=0:' + total + ',loudnorm=I=-16:TP=-1.5:LRA=11[a]';
    }
    args.push('-filter_complex', fc, '-map', '[v]', '-map', '[a]',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-g', String(FPS * 2),
      '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2', '-t', String(total), '-movflags', '+faststart', saida);
    await run('ffmpeg', args, 170000);
    const buf = fs.readFileSync(saida);
    return { mp4: buf, duracao: total, temVoz, fonteVoz, erroReserva, palavras: palavras.length, gancho: !!gancho };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { renderizar, montarAss, temposPalavras };
