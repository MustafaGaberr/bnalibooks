import { getAudioContext, playerGain, retainAudioContext } from '@/components/ui/beui-bookshelf';

const MASTER_GAIN = 0.24;
const MIN_RUSTLE_GAP = 0.18;

type NoisePair = { white: AudioBuffer; paper: AudioBuffer };
const buffers = new WeakMap<AudioContext, NoisePair>();

function createWhiteBuffer(ctx: AudioContext, seconds: number) {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/**
 * Airy paper-fiber grain noise: smoothed pink-ish fluctuations with subtle
 * micro-catches that evoke a cotton-bond sheet flexing and brushing over
 * the next page.
 */
function createPaperBuffer(ctx: AudioContext, seconds: number) {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  let env = 0.65;
  const grain = Math.max(1, Math.round(ctx.sampleRate * 0.004));
  for (let i = 0; i < length; i++) {
    if (i % grain === 0) {
      env = Math.random() < 0.08 ? 1.35 : 0.35 + Math.random() * 0.65;
    }
    const white = Math.random() * 2 - 1;
    last = last * 0.68 + white * 0.32;
    data[i] = last * env;
  }
  return buffer;
}

function ensurePaperOut() {
  const ctx = getAudioContext();
  if (!ctx) return null;
  let pair = buffers.get(ctx);
  if (!pair) {
    pair = {
      white: createWhiteBuffer(ctx, 0.45),
      paper: createPaperBuffer(ctx, 0.7),
    };
    buffers.set(ctx, pair);
  }
  return { ctx, out: playerGain(ctx, 'page', MASTER_GAIN), ...pair };
}

function noiseBurst(
  ctx: AudioContext,
  out: AudioNode,
  buffer: AudioBuffer,
  at: number,
  spec: {
    type: BiquadFilterType;
    freq: number;
    to?: number;
    mid?: number;
    q?: number;
    attack: number;
    decay: number;
    gain: number;
  }
) {
  const peakAt = at + spec.attack;
  const end = peakAt + spec.decay * 1.6;
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = spec.type;
  filter.Q.value = spec.q ?? 0.7;
  filter.frequency.setValueAtTime(spec.freq, at);
  if (spec.mid) {
    filter.frequency.exponentialRampToValueAtTime(spec.mid, at + spec.attack + spec.decay * 0.45);
  }
  if (spec.to) {
    filter.frequency.exponentialRampToValueAtTime(spec.to, peakAt + spec.decay);
  }

  const env = ctx.createGain();
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(spec.gain, peakAt);
  env.gain.setTargetAtTime(0, peakAt, spec.decay / 3);

  src.connect(filter).connect(env).connect(out);
  const offset = Math.random() * Math.max(0, buffer.duration - (end - at) - 0.01);
  src.start(at, offset);
  src.stop(end + 0.02);
  src.onended = () => env.disconnect();
}

function paperBody(ctx: AudioContext, out: AudioNode, at: number) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(140, at);
  osc.frequency.exponentialRampToValueAtTime(112, at + 0.065);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(0.16, at + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, at + 0.065);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + 0.08);
  osc.onended = () => env.disconnect();
}

export interface PageSounds {
  prepare: () => void;
  lift: () => void;
  rustle: (strength?: number) => void;
  settle: () => void;
  fullTurn: () => void;
  dispose: () => void;
}

export function createPageSounds(): PageSounds {
  const release = retainAudioContext();
  let disposed = false;
  let lastRustle = Number.NEGATIVE_INFINITY;
  const live = () => (disposed ? null : ensurePaperOut());

  return {
    prepare() {
      live();
    },
    lift() {
      const s = live();
      if (!s) return;
      noiseBurst(s.ctx, s.out, s.white, s.ctx.currentTime, {
        type: 'highpass',
        freq: 3400,
        q: 0.9,
        attack: 0.002,
        decay: 0.018,
        gain: 0.28,
      });
    },
    rustle(strength = 1) {
      const s = live();
      if (!s) return;
      const now = s.ctx.currentTime;
      if (now - lastRustle < MIN_RUSTLE_GAP) return;
      lastRustle = now;
      noiseBurst(s.ctx, s.out, s.paper, now, {
        type: 'bandpass',
        freq: 850,
        mid: 2300,
        to: 1100,
        q: 0.65,
        attack: 0.045,
        decay: 0.24,
        gain: Math.min(0.95, 0.72 * strength),
      });
    },
    settle() {
      const s = live();
      if (!s) return;
      const now = s.ctx.currentTime;
      noiseBurst(s.ctx, s.out, s.white, now, {
        type: 'lowpass',
        freq: 760,
        q: 0.55,
        attack: 0.003,
        decay: 0.07,
        gain: 0.42,
      });
      paperBody(s.ctx, s.out, now);
    },
    fullTurn() {
      const s = live();
      if (!s) return;
      const now = s.ctx.currentTime;
      noiseBurst(s.ctx, s.out, s.white, now, {
        type: 'highpass',
        freq: 3400,
        q: 0.9,
        attack: 0.002,
        decay: 0.018,
        gain: 0.25,
      });
      noiseBurst(s.ctx, s.out, s.paper, now + 0.03, {
        type: 'bandpass',
        freq: 880,
        mid: 2350,
        to: 1080,
        q: 0.65,
        attack: 0.055,
        decay: 0.28,
        gain: 0.78,
      });
      noiseBurst(s.ctx, s.out, s.white, now + 0.36, {
        type: 'lowpass',
        freq: 740,
        q: 0.55,
        attack: 0.003,
        decay: 0.07,
        gain: 0.44,
      });
      paperBody(s.ctx, s.out, now + 0.36);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      release();
    },
  };
}
