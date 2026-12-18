/*
  The intro's sound, synthesized live with the Web Audio API (no audio files).
  Soft clicks as each puzzle tile lands, then two deep cinematic hits.
  Must be called from a click or key press: browsers only allow audio
  that starts from a user gesture.
*/

function impulse(ctx, seconds, decay) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const buffer = ctx.createBuffer(2, length, rate);
  for (let c = 0; c < 2; c++) {
    const ch = buffer.getChannelData(c);
    for (let i = 0; i < length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
  }
  return buffer;
}

function noiseBuffer(ctx, seconds) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const ch = buffer.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  return buffer;
}

function envelope(ctx, t, peak, attack, release) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
  return g;
}

function tick(ctx, out, t, noise) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 2400 + Math.random() * 1200;
  bp.Q.value = 6;
  const g = envelope(ctx, t, 0.18, 0.002, 0.05);
  src.connect(bp).connect(g).connect(out);
  src.start(t);
  src.stop(t + 0.08);
}

function hit(ctx, out, t, { root, peak, sustain, intervals, noise }) {
  // Sub thump: a sine that drops in pitch, the "weight" of the hit
  const sub = ctx.createOscillator();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(root * 2.4, t);
  sub.frequency.exponentialRampToValueAtTime(root, t + 0.14);
  const subGain = envelope(ctx, t, peak, 0.008, sustain);
  sub.connect(subGain).connect(out);
  sub.start(t);
  sub.stop(t + sustain + 0.2);

  // Body: a detuned chord through a closing low-pass filter
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 0.9;
  lp.frequency.setValueAtTime(2200, t);
  lp.frequency.exponentialRampToValueAtTime(180, t + sustain);
  const bodyGain = envelope(ctx, t, peak * 0.2, 0.015, sustain);
  lp.connect(bodyGain).connect(out);
  intervals.forEach((ratio) => {
    [-7, 7].forEach((detune) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = root * 2 * ratio;
      o.detune.value = detune;
      o.connect(lp);
      o.start(t);
      o.stop(t + sustain + 0.2);
    });
  });

  // Transient: a short burst of filtered noise for the attack
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = 'lowpass';
  hp.frequency.value = 900;
  const nGain = envelope(ctx, t, peak * 0.35, 0.003, 0.22);
  src.connect(hp).connect(nGain).connect(out);
  src.start(t);
  src.stop(t + 0.3);
}

export function playIntroSound({ tiles, hit1, hit2 }) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const now = ctx.currentTime + 0.02;
  const noise = noiseBuffer(ctx, 0.4);

  const master = ctx.createGain();
  master.gain.value = 0.5;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10;
  comp.ratio.value = 4;
  master.connect(comp).connect(ctx.destination);

  const reverb = ctx.createConvolver();
  reverb.buffer = impulse(ctx, 3, 2.6);
  const wet = ctx.createGain();
  wet.gain.value = 0.3;
  reverb.connect(wet).connect(comp);

  const bus = ctx.createGain();
  bus.connect(master);
  bus.connect(reverb);

  tiles.forEach((t) => tick(ctx, bus, now + t, noise));
  hit(ctx, bus, now + hit1, { root: 43.65, peak: 0.75, sustain: 1.3, intervals: [1, 1.5, 2], noise });
  hit(ctx, bus, now + hit2, { root: 58.27, peak: 1, sustain: 3.2, intervals: [1, 1.5, 2, 2.52], noise });

  window.setTimeout(() => ctx.close().catch(() => {}), (hit2 + 4.5) * 1000);
}
