// Tiny synthesised sound effects via WebAudio — no audio files, no network.
// Everything is created on the first user gesture, so autoplay rules never bite.

let ctx = null;
let muted = false;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  unlock() {
    audioCtx();
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted() {
    return muted;
  },
  // Safe stitch: a short warm pluck.
  stitch() {
    blip(520, 0.09, 'triangle', 0.16, 780);
  },
  // Gold tip: a bright two-note chime.
  gold() {
    blip(880, 0.1, 'sine', 0.18, 1320);
    setTimeout(() => blip(1318, 0.14, 'sine', 0.14), 55);
  },
  // Snag (pressed with nothing to stitch): a dull thud.
  snag() {
    blip(140, 0.12, 'square', 0.08, 90);
  },
  // A tear escapes: a low falling buzz.
  escape() {
    blip(220, 0.3, 'sawtooth', 0.1, 70);
  },
  // Wave cleared: a rising arpeggio.
  waveClear() {
    [523, 659, 784].forEach((f, i) =>
      setTimeout(() => blip(f, 0.12, 'triangle', 0.14), i * 70),
    );
  },
  // Game over: a short descending phrase.
  gameOver() {
    [392, 311, 233].forEach((f, i) =>
      setTimeout(() => blip(f, 0.22, 'triangle', 0.14), i * 130),
    );
  },
};
