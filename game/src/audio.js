// Verdant Valley — tiny synthesised sounds. WebAudio only, no audio files:
// every effect is a few oscillator notes or a puff of filtered noise.
let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function audio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type, vol, delay = 0) {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, cutoff) {
  const c = audio();
  if (!c) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = cutoff;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export function sfx(name) {
  if (muted) return;
  try {
    if (name === 'plant') { tone(520, 0.09, 'sine', 0.12); tone(780, 0.12, 'sine', 0.09, 0.06); }
    else if (name === 'water') { noiseBurst(0.28, 0.16, 900); }
    else if (name === 'harvest') { tone(880, 0.1, 'triangle', 0.12); tone(1318, 0.16, 'triangle', 0.1, 0.07); }
    else if (name === 'coin') { tone(1318, 0.08, 'square', 0.05); tone(1760, 0.12, 'square', 0.04, 0.05); }
    else if (name === 'day') { tone(523, 0.1, 'sine', 0.1); tone(659, 0.1, 'sine', 0.1, 0.09); tone(784, 0.16, 'sine', 0.1, 0.18); }
    else if (name === 'click') { tone(600, 0.05, 'sine', 0.07); }
    else if (name === 'error') { tone(160, 0.14, 'sawtooth', 0.06); }
  } catch (e) { /* sound is decoration; a silent game still plays */ }
}
