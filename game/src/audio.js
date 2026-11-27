// WebAudio synth sounds — no audio files, everything is generated.
// The context starts on the first user gesture; muted stays silent.
export function createAudio() {
  return { ctx: null, muted: false, master: null };
}

function ensure(a) {
  if (a.ctx) return a.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  a.ctx = new AC();
  a.master = a.ctx.createGain();
  a.master.gain.value = 0.5;
  a.master.connect(a.ctx.destination);
  return a.ctx;
}

export function unlockAudio(a) {
  const ctx = ensure(a);
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(a, freq, dur, type, vol, slideTo) {
  if (a.muted) return;
  const ctx = ensure(a);
  if (!ctx) return;
  const t0 = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol || 0.2, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g);
  g.connect(a.master);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

// Two-note gobble for a jump.
export function sfxJump(a) {
  tone(a, 520, 0.09, 'square', 0.12, 760);
  setTimeout(() => tone(a, 660, 0.08, 'square', 0.1, 880), 70);
}

export function sfxCorn(a) {
  tone(a, 880, 0.07, 'sine', 0.16);
  setTimeout(() => tone(a, 1320, 0.09, 'sine', 0.14), 60);
}

export function sfxFeather(a) {
  tone(a, 660, 0.1, 'triangle', 0.18, 990);
  setTimeout(() => tone(a, 990, 0.12, 'triangle', 0.16, 1320), 90);
}

export function sfxHit(a) {
  tone(a, 180, 0.22, 'sawtooth', 0.22, 60);
}

export function sfxDash(a) {
  tone(a, 300, 0.16, 'sine', 0.14, 900);
}

export function sfxHide(a) {
  tone(a, 440, 0.12, 'triangle', 0.12, 330);
}

export function sfxEscape(a) {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => setTimeout(() => tone(a, n, 0.22, 'triangle', 0.18), i * 130));
}

export function sfxCaught(a) {
  const notes = [392, 330, 262, 196];
  notes.forEach((n, i) => setTimeout(() => tone(a, n, 0.25, 'sawtooth', 0.14), i * 160));
}

export function sfxClick(a) {
  tone(a, 700, 0.05, 'square', 0.1);
}
