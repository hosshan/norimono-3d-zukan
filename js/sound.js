// 音はすべてその場で合成する(音声ファイルなし)。
let ac, out;
const start = () => {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.35; const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination); }
  ac.resume(); return ac.currentTime + 0.03;
};
let live = [];
export function stop() { for (const [n, g] of live) { try { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, ac.currentTime, 0.05); n.stop(ac.currentTime + 0.3); } catch {} } live = []; }
function env(node, t, d, vol, a = 0.03, r = 0.15) {
  const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + Math.max(a, d - r)); g.gain.linearRampToValueAtTime(0, t + d);
  return g;
}
function tone(t, d, freqs, vol = 0.4, type = 'sine', a, r) { // freqs: 数 または [[時刻,Hz],...]
  const o = ac.createOscillator(), g = env(o, t, d, vol, a, r); o.type = type;
  if (typeof freqs === 'number') o.frequency.value = freqs; else freqs.forEach(([s, f], i) => (i ? o.frequency.linearRampToValueAtTime(f, t + s) : o.frequency.setValueAtTime(f, t + s)));
  o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.05); live.push([o, g]);
}
let nb;
function noise(t, d, f, vol = 0.5, q = 0.7, type = 'lowpass', a, r, f2 = f) {
  if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = env(s, t, d, vol, a, r); s.buffer = nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(f2, t + d);
  s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + d + 0.05); live.push([s, g]);
}
const engine = (t, d, f) => { tone(t, d, [[0, f], [d * 0.4, f * 1.7], [d, f * 1.1]], 0.35, 'sawtooth', 0.1, 0.4); noise(t, d, 260, 0.5, 1, 'lowpass', 0.1, 0.4); };
const S = {
  fire: t => { tone(t, 4, [[0, 320], [1.4, 830], [2.2, 830], [4, 330]], 0.3, 'triangle'); for (let i = 0; i < 5; i++) for (const f of [1250, 2640]) tone(t + 0.3 + i * 0.7, 0.6, f, 0.16, 'sine', 0.005, 0.55); },
  pump: t => { tone(t, 2.6, [[0, 320], [1, 830], [1.6, 830], [2.6, 330]], 0.28, 'triangle'); noise(t + 1.2, 3, 1800, 0.4, 0.5, 'bandpass', 0.5, 1); },
  rescue: t => { tone(t, 2.8, [[0, 320], [1, 830], [1.7, 830], [2.8, 330]], 0.28, 'triangle'); tone(t + 2.2, 2.2, [[0, 90], [0.4, 150], [2.2, 130]], 0.2, 'sawtooth', 0.1, 0.4); },
  garbage: t => { [523, 659, 784, 659, 698, 587, 523].forEach((f, i) => tone(t + i * 0.24, 0.24, f, 0.25, 'triangle', 0.01, 0.12)); noise(t + 1.9, 1.6, 420, 0.5, 0.8, 'bandpass', 0.2, 0.5); },
  mixer: t => { engine(t, 3.4, 40); for (let i = 0; i < 7; i++) noise(t + 0.3 + i * 0.44, 0.4, 700, 0.35, 0.7, 'bandpass', 0.12, 0.2, 380); },
  police: t => tone(t, 4.2, [[0, 400], [0.9, 870], [2.4, 870], [4.2, 400]], 0.3, 'sawtooth'),
  ambulance: t => { for (let i = 0; i < 3; i++) { tone(t + i * 1.3, 0.65, 960, 0.35, 'triangle', 0.02, 0.05); tone(t + 0.65 + i * 1.3, 0.65, 770, 0.35, 'triangle', 0.02, 0.05); } },
  digger: t => { engine(t, 2.6, 48); noise(t + 1.3, 0.8, 900, 0.5, 0.8, 'bandpass', 0.05, 0.5); },
  dump: t => { engine(t, 2, 42); noise(t + 1.6, 1.8, 1400, 0.6, 0.5, 'bandpass', 0.3, 0.9, 500); },
  bus: t => { noise(t, 0.7, 3500, 0.35, 0.6, 'highpass', 0.01, 0.6); tone(t + 0.9, 0.5, 660, 0.3, 'sine', 0.01, 0.4); tone(t + 1.3, 0.8, 528, 0.3, 'sine', 0.01, 0.7); },
  shinkansen: t => { noise(t, 3.4, 300, 0.7, 0.8, 'bandpass', 1.4, 1.6, 900); tone(t + 0.6, 1.4, 415, 0.16, 'sawtooth', 0.05, 0.4); tone(t + 0.6, 1.4, 523, 0.16, 'sawtooth', 0.05, 0.4); },
  steam: t => { for (const f of [392, 494, 587]) tone(t, 1.5, [[0, f * 0.94], [0.15, f], [1.2, f], [1.5, f * 0.9]], 0.16, 'triangle'); noise(t, 1.5, 2500, 0.12, 0.6, 'highpass'); for (let i = 0; i < 6; i++) noise(t + 1.7 + i * 0.36, 0.26, 700, 0.6, 0.8, 'bandpass', 0.01, 0.2); },
  jet: t => { noise(t, 4.2, 300, 0.8, 0.5, 'lowpass', 1.5, 1.6, 1500); tone(t, 4.2, [[0, 700], [2.2, 1900], [4.2, 1500]], 0.05, 'sine', 1, 1.5); },
  heli: t => { for (let i = 0; i < 26; i++) noise(t + i * 0.13, 0.1, 190, 0.9, 1.2, 'lowpass', 0.01, 0.07); },
  rocket: t => { for (let i = 0; i < 3; i++) tone(t + i * 0.6, 0.18, 880, 0.25); tone(t + 1.8, 0.5, 1175, 0.25); noise(t + 2.2, 4.4, 160, 1, 0.6, 'lowpass', 0.3, 2.6, 700); },
  ship: t => { for (const f of [82, 123, 165]) tone(t, 2.8, f, 0.3, 'sawtooth', 0.15, 0.5); noise(t, 3.4, 600, 0.12, 0.5, 'lowpass', 0.8, 1); },
};
export function play(id) { const t = start(); stop(); S[id]?.(t); }
export function pop() { const t = start(); tone(t, 0.12, [[0, 520], [0.1, 880]], 0.22, 'sine', 0.005, 0.08); }
export function fanfare() { const t = start(); [523, 659, 784, 1047].forEach((f, i) => tone(t + i * 0.11, i === 3 ? 0.5 : 0.14, f, 0.25, 'triangle', 0.01, 0.1)); }
