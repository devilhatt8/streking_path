/**
 * Synthesized sound design — no sample files, so every cue is original
 * and nothing is copied from a copyrighted source.
 *
 * The AudioContext starts suspended until the first user gesture; every
 * play call resumes it, and clicking a task is itself a gesture.
 */

let ctx = null;
let muted = false;

function context() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** One shaped oscillator note. */
function note(ac, { freq, start, duration, type = "sine", peak = 0.2, glideTo }) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + duration);

  // Fast attack, exponential decay — reads as "crisp" rather than "beep".
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/** Filtered noise burst — used for transients and shimmer. */
function noise(ac, { start, duration, peak = 0.12, freq = 2000, q = 1, type = "bandpass" }) {
  const frames = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;

  const src = ac.createBufferSource();
  src.buffer = buffer;

  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(freq, start);
  filter.Q.value = q;

  const gain = ac.createGain();
  gain.gain.setValueAtTime(peak, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(start);
  src.stop(start + duration);
}

/**
 * Task completed: short ascending two-note blip.
 * `combo` raises the pitch on consecutive completions so streaks *sound* escalating.
 */
export function playTaskComplete(combo = 0) {
  if (muted) return;
  const ac = context();
  if (!ac) return;

  const t = ac.currentTime;
  const step = Math.min(combo, 8);
  const base = 660 * Math.pow(2, (step * 1.2) / 12);

  note(ac, { freq: base, start: t, duration: 0.09, type: "triangle", peak: 0.18 });
  note(ac, { freq: base * 1.5, start: t + 0.07, duration: 0.16, type: "triangle", peak: 0.16 });
  noise(ac, { start: t, duration: 0.05, peak: 0.05, freq: 4200, q: 0.8 });
}

/** Focus session finished: warm, resolved three-note arpeggio. */
export function playSessionComplete() {
  if (muted) return;
  const ac = context();
  if (!ac) return;

  const t = ac.currentTime;
  [523.25, 659.25, 783.99].forEach((f, i) => {
    note(ac, { freq: f, start: t + i * 0.11, duration: 0.5, type: "sine", peak: 0.16 });
  });
}

/**
 * All tasks done — the "ACE moment".
 * Anticipation riser -> sub-bass + metallic impact -> major-chord bloom -> shimmer tail.
 */
export function playDayComplete() {
  if (muted) return;
  const ac = context();
  if (!ac) return;

  const t = ac.currentTime;

  // 1. Anticipation — rising filtered sweep
  noise(ac, { start: t, duration: 0.22, peak: 0.07, freq: 700, q: 1.5, type: "bandpass" });
  note(ac, { freq: 180, start: t, duration: 0.22, type: "sawtooth", peak: 0.05, glideTo: 900 });

  const hit = t + 0.24;

  // 2. Impact — sub-bass thud + bright metallic transient (the blade ring)
  note(ac, { freq: 110, start: hit, duration: 0.55, type: "sine", peak: 0.32, glideTo: 55 });
  noise(ac, { start: hit, duration: 0.5, peak: 0.16, freq: 5200, q: 0.6, type: "highpass" });

  // 3. Resolution — major chord swell (C major, octave-doubled)
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    note(ac, { freq: f, start: hit + 0.04 + i * 0.02, duration: 1.5, type: "sine", peak: 0.13 });
  });

  // 4. Sparkle tail
  for (let i = 0; i < 5; i++) {
    noise(ac, {
      start: hit + 0.5 + i * 0.11,
      duration: 0.3,
      peak: 0.035,
      freq: 6000 + i * 900,
      q: 3,
    });
  }
}

/** Soft tick for starting/stopping the timer. */
export function playClick() {
  if (muted) return;
  const ac = context();
  if (!ac) return;
  noise(ac, { start: ac.currentTime, duration: 0.03, peak: 0.06, freq: 2400, q: 1.2 });
}
