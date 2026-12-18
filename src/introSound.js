/*
  Intro sound, synthesized live with the Web Audio API (no audio files).
  A low rumble builds while the page collapses into a point of light,
  a short silence, then a heavy bass impact with a long, vibrating tail.

  Laptop and phone speakers can't reproduce the deepest frequencies, so
  each low layer has a saturated copy that adds audible harmonics: you
  "feel" the bass even on small speakers.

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
  // Brown-ish noise: deeper and rounder than white noise
  let last = 0;
  for (let i = 0; i < ch.length; i++) {
    last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.02;
    ch[i] = last * 3.5;
  }
  return buffer;
}

function saturator(ctx, amount) {
  const shaper = ctx.createWaveShaper();
  const n = 1024;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    curve[i] = Math.tanh(amount * x) / Math.tanh(amount);
  }
  shaper.curve = curve;
  shaper.oversample = '4x';
  return shaper;
}

function gainAt(ctx, points) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, points[0][0]);
  points.slice(1).forEach(([t, v]) => g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0001), t));
  return g;
}

/* Builds from silence while the page pulls into the center */
function riser(ctx, out, t0, t1, noise) {
  const dur = t1 - t0;

  // Rising sub
  const sub = ctx.createOscillator();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(28, t0);
  sub.frequency.exponentialRampToValueAtTime(58, t1);
  const subGain = gainAt(ctx, [[t0], [t0 + dur * 0.6, 0.18], [t1 - 0.02, 0.4], [t1, 0.0001]]);
  sub.connect(subGain).connect(out);

  // Saturated copy so small speakers hear it
  const grit = ctx.createOscillator();
  grit.type = 'sine';
  grit.frequency.setValueAtTime(56, t0);
  grit.frequency.exponentialRampToValueAtTime(116, t1);
  const sat = saturator(ctx, 3);
  const satLp = ctx.createBiquadFilter();
  satLp.type = 'lowpass';
  satLp.frequency.value = 500;
  const gritGain = gainAt(ctx, [[t0], [t1 - 0.02, 0.09], [t1, 0.0001]]);
  grit.connect(sat).connect(satLp).connect(gritGain).connect(out);

  // Air being pulled in: filtered noise sweeping upward
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 1.2;
  bp.frequency.setValueAtTime(120, t0);
  bp.frequency.exponentialRampToValueAtTime(1800, t1);
  const airGain = gainAt(ctx, [[t0], [t1 - 0.03, 0.2], [t1, 0.0001]]);
  src.connect(bp).connect(airGain).connect(out);

  [sub, grit, src].forEach((n) => {
    n.start(t0);
    n.stop(t1 + 0.05);
  });
}

/* The explosion */
function impact(ctx, out, t, noise) {
  const tail = 3.8;

  // Main sub drop
  const sub = ctx.createOscillator();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(110, t);
  sub.frequency.exponentialRampToValueAtTime(34, t + 0.35);
  const subGain = gainAt(ctx, [[t], [t + 0.006, 1], [t + 0.5, 0.6], [t + tail, 0.0001]]);
  sub.connect(subGain).connect(out);

  // A second sub a few Hz away: the two beat against each other,
  // which is the slow "vibration" you feel in the tail
  const beat = ctx.createOscillator();
  beat.type = 'sine';
  beat.frequency.setValueAtTime(100, t);
  beat.frequency.exponentialRampToValueAtTime(37, t + 0.4);
  const beatGain = gainAt(ctx, [[t], [t + 0.01, 0.55], [t + tail * 0.85, 0.0001]]);
  beat.connect(beatGain).connect(out);

  // Saturated body: audible "weight" on laptop speakers
  const body = ctx.createOscillator();
  body.type = 'sine';
  body.frequency.setValueAtTime(180, t);
  body.frequency.exponentialRampToValueAtTime(62, t + 0.3);
  const sat = saturator(ctx, 5);
  const bodyLp = ctx.createBiquadFilter();
  bodyLp.type = 'lowpass';
  bodyLp.frequency.setValueAtTime(900, t);
  bodyLp.frequency.exponentialRampToValueAtTime(160, t + 1.6);
  const bodyGain = gainAt(ctx, [[t], [t + 0.005, 0.32], [t + 1.8, 0.0001]]);
  body.connect(sat).connect(bodyLp).connect(bodyGain).connect(out);

  // Blast: a burst of deep noise that closes down fast
  const blast = ctx.createBufferSource();
  blast.buffer = noise;
  const blastLp = ctx.createBiquadFilter();
  blastLp.type = 'lowpass';
  blastLp.frequency.setValueAtTime(2600, t);
  blastLp.frequency.exponentialRampToValueAtTime(140, t + 0.9);
  const blastGain = gainAt(ctx, [[t], [t + 0.004, 0.9], [t + 1.2, 0.0001]]);
  blast.connect(blastLp).connect(blastGain).connect(out);

  // Rumble: low noise that lingers like an aftershock
  const rumble = ctx.createBufferSource();
  rumble.buffer = noise;
  const rumbleLp = ctx.createBiquadFilter();
  rumbleLp.type = 'lowpass';
  rumbleLp.frequency.value = 180;
  const rumbleGain = gainAt(ctx, [[t], [t + 0.15, 0.6], [t + tail, 0.0001]]);
  rumble.connect(rumbleLp).connect(rumbleGain).connect(out);

  [sub, beat, body].forEach((n) => {
    n.start(t);
    n.stop(t + tail + 0.1);
  });
  blast.start(t);
  blast.stop(t + 1.3);
  rumble.start(t, 0.5);
  rumble.stop(t + tail + 0.1);
}

export function playIntroSound({ riseEnd, boom }) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const now = ctx.currentTime + 0.02;
  const noise = noiseBuffer(ctx, 5);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.knee.value = 8;
  comp.ratio.value = 5;
  comp.attack.value = 0.002;
  comp.release.value = 0.3;
  const master = ctx.createGain();
  master.gain.value = 0.8;
  comp.connect(master).connect(ctx.destination);

  const reverb = ctx.createConvolver();
  reverb.buffer = impulse(ctx, 4.5, 2.2);
  const wet = ctx.createGain();
  wet.gain.value = 0.32;
  reverb.connect(wet).connect(comp);

  const bus = ctx.createGain();
  bus.connect(comp);
  bus.connect(reverb);

  riser(ctx, bus, now, now + riseEnd, noise);
  impact(ctx, bus, now + boom, noise);

  window.setTimeout(() => ctx.close().catch(() => {}), (boom + 6) * 1000);
}
