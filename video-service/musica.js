// Trilha instrumental suave gerada por código (sem direitos autorais de terceiros).
// Gera um WAV estéreo 44,1 kHz: acordes em "pad", baixo e um arpejo leve.
'use strict';
const SR = 44100;
const nota = (m) => 440 * Math.pow(2, (m - 69) / 12);
// Progressões em tons maiores, calmas (graus: I V vi IV, I vi IV V, vi IV I V).
const PROG = [[0, 7, 9, 5], [0, 9, 5, 7], [9, 5, 0, 7], [5, 0, 7, 9]];
const TONS = [60, 62, 57, 55, 64]; // Dó, Ré, Lá, Sol, Mi
function triade(raiz, grau) {
  const menor = grau === 9 || grau === 4 || grau === 2;
  const r = raiz + grau;
  return [r, r + (menor ? 3 : 4), r + 7];
}
function rnd(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function gerar(segundos, seed = 1) {
  const r = rnd(seed);
  const tom = TONS[Math.floor(r() * TONS.length)] - 12;
  const prog = PROG[Math.floor(r() * PROG.length)];
  const bpm = 64 + Math.floor(r() * 10);
  const comp = 4 * 60 / bpm; // um acorde por compasso
  const n = Math.ceil(segundos * SR);
  const L = new Float32Array(n), R = new Float32Array(n);
  const nComp = Math.ceil(segundos / comp) + 1;
  for (let c = 0; c < nComp; c++) {
    const t0 = c * comp, grau = prog[c % prog.length];
    const ac = triade(tom, grau);
    const vozes = [ac[0] + 12, ac[1] + 12, ac[2] + 12, ac[0] + 24];
    const i0 = Math.floor(t0 * SR), dur = comp + 1.2, i1 = Math.min(n, Math.floor((t0 + dur) * SR));
    // Pad: senos levemente desafinados com envelope lento.
    vozes.forEach((m, k) => {
      const f = nota(m), det = [0.997, 1.003], pan = 0.3 + 0.4 * (k / 3);
      for (let i = i0; i < i1; i++) {
        const t = (i - i0) / SR;
        const env = Math.min(1, t / 1.1) * Math.min(1, Math.max(0, (dur - t) / 1.2));
        let v = 0;
        for (const d of det) { const ph = 2 * Math.PI * f * d * (i / SR); v += Math.sin(ph) + 0.18 * Math.sin(2 * ph) + 0.06 * Math.sin(3 * ph); }
        v *= 0.022 * env;
        L[i] += v * (1 - pan); R[i] += v * pan;
      }
    });
    // Baixo
    const fb = nota(ac[0] - 12);
    for (let i = i0; i < i1; i++) {
      const t = (i - i0) / SR; const env = Math.min(1, t / 0.4) * Math.min(1, Math.max(0, (dur - t) / 1.0));
      const v = 0.05 * env * Math.sin(2 * Math.PI * fb * i / SR); L[i] += v; R[i] += v;
    }
    // Arpejo suave (colcheias), com decaimento.
    const passo = comp / 8, seq = [0, 1, 2, 3, 2, 1, 2, 1];
    for (let k = 0; k < 8; k++) {
      const m = vozes[seq[k]] + 12, f = nota(m), a0 = Math.floor((t0 + k * passo) * SR);
      const a1 = Math.min(n, a0 + Math.floor(1.6 * SR)), pan = k % 2 ? 0.65 : 0.35;
      for (let i = a0; i < a1; i++) {
        const t = (i - a0) / SR; const env = Math.exp(-t * 3.2) * Math.min(1, t / 0.01);
        const v = 0.018 * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t));
        L[i] += v * (1 - pan); R[i] += v * pan;
      }
    }
  }
  // Normaliza e escreve WAV 16 bits.
  let pico = 0; for (let i = 0; i < n; i++) pico = Math.max(pico, Math.abs(L[i]), Math.abs(R[i]));
  const g = pico > 0 ? 0.7 / pico : 1;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * g * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * g * 32767))), 46 + i * 4);
  }
  return buf;
}
module.exports = { gerar };
