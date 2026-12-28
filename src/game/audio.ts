"use client";

let context: AudioContext | null = null;
let master: GainNode | null = null;
let room: ConvolverNode | null = null;
let muted = false;

function makeRoom(ctx: AudioContext): ConvolverNode {
  const seconds = 1.8;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3.2;
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = buffer;
  return convolver;
}

/** Call from a click or key press: browsers keep sound off until the player does something. */
export function wakeAudio(): AudioContext {
  if (!context) {
    context = new AudioContext({ latencyHint: "interactive" });
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 6;
    master = context.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(limiter).connect(context.destination);
    room = makeRoom(context);
    const wet = context.createGain();
    wet.gain.value = 0.22;
    room.connect(wet).connect(master);
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

export function setMuted(value: boolean) {
  muted = value;
  if (context && master) master.gain.setTargetAtTime(value ? 0 : 0.9, context.currentTime, 0.02);
}

const frequency = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

const PARTIALS = [
  { ratio: 1, gain: 1, decay: 1 },
  { ratio: 2.001, gain: 0.42, decay: 0.7 },
  { ratio: 3.003, gain: 0.2, decay: 0.5 },
  { ratio: 4.008, gain: 0.1, decay: 0.35 },
  { ratio: 5.015, gain: 0.05, decay: 0.25 },
];

export interface Voice {
  release: () => void;
}

export function playPiano(midi: number, options: { at?: number; volume?: number; ring?: number } = {}): Voice {
  const ctx = wakeAudio();
  const at = Math.max(ctx.currentTime, options.at ?? 0);
  const volume = options.volume ?? 0.3;
  const ring = options.ring ?? 1.9;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, at);
  out.gain.linearRampToValueAtTime(volume, at + 0.006);
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(Math.min(9000, frequency(midi) * 9), at);
  tone.frequency.exponentialRampToValueAtTime(Math.max(500, frequency(midi) * 2.5), at + ring * 0.7);
  tone.connect(out);
  out.connect(master!);
  out.connect(room!);
  const oscillators = PARTIALS.map(({ ratio, gain, decay }) => {
    const oscillator = ctx.createOscillator();
    oscillator.frequency.value = frequency(midi) * ratio;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(gain, at);
    envelope.gain.exponentialRampToValueAtTime(0.0004, at + ring * decay);
    oscillator.connect(envelope).connect(tone);
    oscillator.start(at);
    oscillator.stop(at + ring + 0.1);
    return oscillator;
  });
  oscillators[0].onended = () => out.disconnect();
  return {
    release: () => {
      const now = ctx.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setTargetAtTime(0, now, 0.16);
    },
  };
}

export function playBacking(pitches: readonly number[], at: number, duration: number) {
  const ctx = wakeAudio();
  playPiano(pitches[0] - 12, { at, volume: 0.13, ring: Math.max(1.6, duration * 1.1) });
  pitches.forEach((midi) => {
    const pad = ctx.createOscillator();
    pad.type = "sine";
    pad.frequency.value = frequency(midi);
    const gain = ctx.createGain();
    const start = Math.max(at, ctx.currentTime);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.028, start + Math.min(0.25, duration / 3));
    gain.gain.setTargetAtTime(0, start + duration * 0.85, 0.18);
    pad.connect(gain).connect(master!);
    pad.start(start);
    pad.stop(start + duration + 1);
  });
}

function sweep(from: number, to: number, seconds: number, volume: number, type: OscillatorType = "sine", delay = 0) {
  const ctx = wakeAudio();
  const at = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, at);
  oscillator.frequency.exponentialRampToValueAtTime(to, at + seconds);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  oscillator.connect(gain).connect(master!);
  oscillator.start(at);
  oscillator.stop(at + seconds + 0.05);
}

export const sounds = {
  tap: () => sweep(420, 760, 0.09, 0.09),
  splash: () => {
    sweep(900, 160, 0.35, 0.12);
    sweep(260, 980, 0.28, 0.08, "sine", 0.12);
  },
  countdown: () => playPiano(72, { volume: 0.16, ring: 0.6 }),
  go: () => [72, 76, 79].forEach((m) => playPiano(m, { volume: 0.14, ring: 0.9 })),
  power: () => {
    const ctx = wakeAudio();
    [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => playPiano(m, { at: ctx.currentTime + i * 0.045, volume: 0.16, ring: 1.2 }));
  },
  coins: () => {
    sweep(990, 1000, 0.1, 0.1, "triangle");
    sweep(1320, 1340, 0.35, 0.1, "triangle", 0.09);
  },
  fanfare: () => {
    const ctx = wakeAudio();
    [60, 64, 67, 72].forEach((m, i) => playPiano(m, { at: ctx.currentTime + i * 0.13, volume: 0.22, ring: 1.4 }));
    [64, 67, 72, 76].forEach((m) => playPiano(m, { at: ctx.currentTime + 0.58, volume: 0.16, ring: 2.4 }));
  },
};
