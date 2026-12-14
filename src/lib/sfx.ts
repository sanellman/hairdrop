/**
 * Tiny synthesized sound effects for the drop game (Web Audio, no sound files).
 * Browsers only allow audio after a user gesture, so call unlockAudio() from a pointer/click handler first.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
let lastHitAt = 0;

export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
}

export function setMuted(m: boolean) {
  muted = m;
}

function ready(): [AudioContext, GainNode] | null {
  if (muted || !ctx || !master || ctx.state !== "running") return null;
  return [ctx, master];
}

/** One short tone with a fast attack and exponential decay, optionally gliding in pitch. */
function tone(type: OscillatorType, freq: number, vol: number, decay: number, at = 0, glideTo?: number) {
  const r = ready();
  if (!r) return;
  const [ac, out] = r;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + decay * 0.8);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + decay + 0.02);
}

/**
 * Two pieces (or a piece and the jar) knocking together: a soft wooden "tok".
 * strength 0..1 sets loudness; size 0..1 (small..big piece) sets pitch, bigger is lower.
 */
export function playHit(strength: number, size: number) {
  if (!ready()) return;
  const now = performance.now();
  if (now - lastHitAt < 35) return; // don't machine-gun when a pile settles
  lastHitAt = now;
  const freq = (620 - size * 360) * (0.94 + Math.random() * 0.12);
  const vol = 0.04 + 0.22 * strength;
  tone("sine", freq, vol, 0.12, 0, freq * 0.55);
  tone("triangle", freq * 2.1, vol * 0.35, 0.05);
}

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

/** Merge: a bright two-note "pling" that climbs higher for bigger pieces. */
export function playMerge(tier: number) {
  const base = 523.25 * Math.pow(2, SCALE[Math.min(tier, SCALE.length - 1)] / 12);
  tone("sine", base, 0.18, 0.35);
  tone("triangle", base * 2, 0.05, 0.25);
  tone("sine", base * 1.5, 0.15, 0.4, 0.07);
}

/** Dropping a piece: a soft little "pop". */
export function playDrop() {
  tone("sine", 360, 0.08, 0.09, 0, 220);
}

/** Game over: a gentle falling three-note phrase. */
export function playGameOver() {
  [659.25, 523.25, 392].forEach((f, i) => tone("triangle", f, 0.12, 0.45, i * 0.18));
}
