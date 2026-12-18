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

function whiteNoise(ctx, seconds) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const ch = buffer.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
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

/* Builds from silence through the collapse and the shake */
function riser(ctx, out, t0, t1, noise, hiss) {
  const dur = t1 - t0;
  const nodes = [];

  // Rising sub underneath everything
  const sub = ctx.createOscillator();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(28, t0);
  sub.frequency.exponentialRampToValueAtTime(62, t1);
  const subGain = gainAt(ctx, [[t0], [t0 + dur * 0.6, 0.16], [t1 - 0.02, 0.38], [t1, 0.0001]]);
  sub.connect(subGain).connect(out);
  nodes.push(sub);

  // Saturated copy so small speakers hear the low end
  const grit = ctx.createOscillator();
  grit.type = 'sine';
  grit.frequency.setValueAtTime(56, t0);
  grit.frequency.exponentialRampToValueAtTime(124, t1);
  const sat = saturator(ctx, 3);
  const satLp = ctx.createBiquadFilter();
  satLp.type = 'lowpass';
  satLp.frequency.value = 500;
  const gritGain = gainAt(ctx, [[t0], [t1 - 0.02, 0.08], [t1, 0.0001]]);
  grit.connect(sat).connect(satLp).connect(gritGain).connect(out);
  nodes.push(grit);

  // The riser tone: two detuned sines sweeping up, pulsing faster and faster
  const tone = ctx.createGain();
  tone.gain.value = 0.5;
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(3, t0);
  lfo.frequency.exponentialRampToValueAtTime(24, t1);
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.5;
  lfo.connect(lfoDepth).connect(tone.gain);
  const toneLevel = gainAt(ctx, [[t0], [t0 + dur * 0.35, 0.03], [t1 - 0.02, 0.16], [t1, 0.0001]]);
  tone.connect(toneLevel).connect(out);
  [0, 9].forEach((detune) => {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(160, t0);
    o.frequency.exponentialRampToValueAtTime(980, t1);
    o.detune.value = detune;
    o.connect(tone);
    nodes.push(o);
  });
  // An octave below for body
  const low = ctx.createOscillator();
  low.type = 'triangle';
  low.frequency.setValueAtTime(80, t0);
  low.frequency.exponentialRampToValueAtTime(490, t1);
  const lowGain = gainAt(ctx, [[t0], [t1 - 0.02, 0.06], [t1, 0.0001]]);
  low.connect(lowGain).connect(out);
  nodes.push(low, lfo);

  // Hiss sweeping upward, the classic riser "whoosh"
  const h = ctx.createBufferSource();
  h.buffer = hiss;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(250, t0);
  hp.frequency.exponentialRampToValueAtTime(5500, t1);
  const bp = ctx.createBiquadFilter();
  bp.type = 'peaking';
  bp.frequency.setValueAtTime(600, t0);
  bp.frequency.exponentialRampToValueAtTime(7000, t1);
  bp.gain.value = 8;
  const hissGain = gainAt(ctx, [[t0], [t0 + dur * 0.5, 0.03], [t1 - 0.02, 0.14], [t1, 0.0001]]);
  h.connect(hp).connect(bp).connect(hissGain).connect(out);
  nodes.push(h);

  // Air being pulled in
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const air = ctx.createBiquadFilter();
  air.type = 'bandpass';
  air.Q.value = 1.2;
  air.frequency.setValueAtTime(120, t0);
  air.frequency.exponentialRampToValueAtTime(1600, t1);
  const airGain = gainAt(ctx, [[t0], [t1 - 0.03, 0.16], [t1, 0.0001]]);
  src.connect(air).connect(airGain).connect(out);
  nodes.push(src);

  nodes.forEach((n) => {
    n.start(t0);
    n.stop(t1 + 0.05);
  });
}

/* The explosion */
function impact(ctx, out, t, noise) {
  const tail = 2.4;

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

  // Dissipation: a wash of air that slowly settles and darkens
  const wash = ctx.createBufferSource();
  wash.buffer = noise;
  const washLp = ctx.createBiquadFilter();
  washLp.type = 'lowpass';
  washLp.frequency.setValueAtTime(1400, t + 0.1);
  washLp.frequency.exponentialRampToValueAtTime(70, t + 4);
  const washGain = gainAt(ctx, [[t + 0.05], [t + 0.35, 0.3], [t + 4, 0.0001]]);
  wash.connect(washLp).connect(washGain).connect(out);
  wash.start(t + 0.05, 1);
  wash.stop(t + 4.1);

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
  const noise = noiseBuffer(ctx, 8);
  const hiss = whiteNoise(ctx, 4);

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.knee.value = 8;
  comp.ratio.value = 5;
  comp.attack.value = 0.002;
  comp.release.value = 0.3;
  const master = ctx.createGain();
  master.gain.value = 0.8;
  comp.connect(master).connect(ctx.destination);

  // A big, long room: the explosion rings out and fades over several seconds
  const reverb = ctx.createConvolver();
  reverb.buffer = impulse(ctx, 4.3, 1.9);
  const wet = ctx.createGain();
  wet.gain.value = 0.3;
  reverb.connect(wet).connect(comp);

  // Echoes that repeat and get darker each time, like the blast bouncing away
  const echo = ctx.createDelay(2);
  echo.delayTime.value = 0.34;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.38;
  const echoTone = ctx.createBiquadFilter();
  echoTone.type = 'lowpass';
  echoTone.frequency.value = 700;
  echo.connect(echoTone).connect(feedback).connect(echo);
  const echoOut = ctx.createGain();
  echoOut.gain.value = 0.45;
  echoTone.connect(echoOut);
  echoOut.connect(comp);
  echoOut.connect(reverb);

  const riseBus = ctx.createGain();
  riseBus.connect(comp);
  riseBus.connect(reverb);

  const impactBus = ctx.createGain();
  impactBus.connect(comp);
  impactBus.connect(reverb);
  const reverbBoost = ctx.createGain();
  reverbBoost.gain.value = 0.6; // extra reverb on the explosion only
  impactBus.connect(reverbBoost).connect(reverb);
  impactBus.connect(echo);

  riser(ctx, riseBus, now, now + riseEnd, noise, hiss);
  impact(ctx, impactBus, now + boom, noise);

  window.setTimeout(() => ctx.close().catch(() => {}), (boom + 7) * 1000);
}
