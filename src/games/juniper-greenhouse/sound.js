// Short nursery sounds. Soil, water, a coin, and the door bell.
// Custom nodes go through withMix so they start only once the shared mixer is running.
// tone() is the same mixer, for a stub that has not grown a context yet.

import { withMix } from '../../sound.js';

const GAP = 90;
const KINDS = new Set(['soil', 'water', 'coin', 'bell']);

let lastKind = '';
let lastAt = -Infinity;

function tone(audio, freq, dur, gain, extra = {}) {
  if (typeof audio?.tone !== 'function') return;
  audio.tone({ freq, dur, type: 'sine', gain, ...extra });
}

/** A soft body for the pat and the pour. Ignored when the mixer has no graph yet. */
function body(audio, { freq, slide, dur, gain, type = 'triangle' }) {
  withMix(audio, (ctx, dest, time) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), time + dur);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 3, time);
    amp.gain.setValueAtTime(gain, time);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(filter);
    filter.connect(amp);
    amp.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  });
}

/**
 * Play one cue. Returns false when there is no mixer, the kind is unknown,
 * or the same cue was asked again inside a short breath.
 */
export function cue(audio, kind, { now = Date.now(), index = 0 } = {}) {
  if (!audio || (!audio.tone && !audio.play && !audio.context)) return false;
  if (!KINDS.has(kind)) return false;
  if (kind === lastKind && now - lastAt < GAP) return false;
  lastAt = now;
  lastKind = kind;

  if (kind === 'soil') {
    tone(audio, 180, 0.09, 0.04, { type: 'triangle', slideTo: 110 });
    body(audio, { freq: 140, slide: 80, dur: 0.12, gain: 0.035, type: 'triangle' });
    return true;
  }
  if (kind === 'water') {
    tone(audio, 620, 0.14, 0.028, { slideTo: 280 });
    tone(audio, 740, 0.1, 0.016, { delay: 0.06, slideTo: 360 });
    body(audio, { freq: 520, slide: 220, dur: 0.18, gain: 0.022, type: 'sine' });
    return true;
  }
  if (kind === 'coin') {
    const freq = [784, 880, 988, 1046, 1174][Math.abs(index | 0) % 5];
    tone(audio, freq, 0.09, 0.04);
    tone(audio, freq / 2, 0.11, 0.016, { delay: 0.02, type: 'triangle' });
    return true;
  }
  if (kind === 'bell') {
    tone(audio, 784, 0.18, 0.035);
    tone(audio, 1046, 0.22, 0.02, { delay: 0.07 });
    return true;
  }
  return false;
}
