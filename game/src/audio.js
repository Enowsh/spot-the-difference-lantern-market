// Tiny WebAudio synth: no audio files, every cue is a few oscillators.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
export function unlockAudio() { ensureContext(); }

export function playFind(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 7));
  tone(base, 0, 0.16, "sine", 0.14);
  tone(base * 1.5, 0.07, 0.22, "sine", 0.12);
  tone(base * 2, 0.14, 0.28, "triangle", 0.08);
}
export function playWrong() {
  tone(196, 0, 0.18, "square", 0.05);
  tone(147, 0.09, 0.24, "square", 0.05);
}
export function playHint() {
  tone(880, 0, 0.14, "triangle", 0.1);
  tone(1175, 0.1, 0.2, "triangle", 0.1);
  tone(1568, 0.2, 0.3, "sine", 0.07);
}
export function playClick() { tone(520, 0, 0.07, "triangle", 0.06); }
export function playTick() { tone(1046, 0, 0.06, "square", 0.035); }
export function playClear() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
    tone(f, i * 0.11, 0.34, "triangle", 0.11));
}
export function playTimeUp() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, "sine", 0.1));
}
