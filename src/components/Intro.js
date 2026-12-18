import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { data } from '../data/content';
import { playIntroSound } from '../introSound';
import { ArrowRight, SoundIcon } from './Icons';
import { ease } from './Motion';

/*
  Landing screen + intro.
  After "Enter", the whole landing page collapses into a single point of
  light in the center. It hangs there for a beat, then detonates: a flash,
  a shockwave and a burst of particles blow a hole open onto the site.
  Sound and animation run on one shared timeline (seconds after the click).
*/
const IMPLODE = 1.15; // landing page has collapsed into the point
const SHAKE = 0.62; // the point trembles, harder and harder
const BOOM = IMPLODE + SHAKE; // detonation
const RISE_END = BOOM - 0.07; // riser cuts out: a split second of silence
const DONE = BOOM + 1.45; // intro removed

// Jitter path for the shake: alternating offsets that grow in size
const SHAKE_STEPS = 18;
const SHAKE_X = Array.from({ length: SHAKE_STEPS + 1 }, (_, i) =>
  i === 0 ? 0 : (i % 2 ? 1 : -1) * (0.6 + (i / SHAKE_STEPS) * 5) * (0.7 + 0.3 * Math.abs(Math.sin(i * 3.1)))
);
const SHAKE_Y = Array.from({ length: SHAKE_STEPS + 1 }, (_, i) =>
  i === 0 ? 0 : (i % 3 === 0 ? 1 : -1) * (0.5 + (i / SHAKE_STEPS) * 4.2) * (0.6 + 0.4 * Math.abs(Math.cos(i * 1.7)))
);

const PARTICLES = Array.from({ length: 34 }, (_, i) => {
  const angle = (i / 34) * Math.PI * 2 + Math.sin(i * 12.9898) * 0.25;
  const dist = 28 + ((i * 37) % 30); // in vmax
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    size: 2 + (i % 3),
    delay: (i % 5) * 0.015,
    duration: 0.9 + ((i * 7) % 5) * 0.12,
    alt: i % 2 === 0,
  };
});

function Landing({ onEnter }) {
  return (
    <div className="flex flex-col items-center px-6 text-center">
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.8, ease }}
        className="font-mono text-xs uppercase tracking-[0.35em] text-muted"
      >
        michael-martinez.dev
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.9, ease }}
        className="mt-6 text-5xl font-semibold tracking-[-0.04em] text-ink md:text-7xl"
      >
        {data.name}
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.8, ease }}
        className="mt-4 text-lg text-muted"
      >
        {data.title}
      </motion.p>
      <motion.button
        type="button"
        onClick={onEnter}
        autoFocus
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, duration: 0.8, ease }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        className="group relative mt-12 inline-flex items-center gap-3 rounded-full bg-accent px-9 py-4 text-base font-medium text-onaccent shadow-[0_0_60px_-10px_rgb(var(--accent)/0.7)]"
      >
        <span className="pulse-soft absolute inset-0 rounded-full bg-accent/50" aria-hidden="true" />
        <span className="relative">Enter</span>
        <ArrowRight className="relative transition-transform group-hover:translate-x-1" />
      </motion.button>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.8 }}
        className="mt-7 flex items-center gap-2 font-mono text-[11px] text-muted"
      >
        <SoundIcon width={14} height={14} /> Sound on for the full effect
      </motion.p>
    </div>
  );
}

export default function Intro({ onReveal, onDone }) {
  const [phase, setPhase] = useState('gate'); // gate -> implode -> boom
  const phaseRef = useRef('gate');
  const timers = useRef([]);
  // Radius that clears the whole screen from the center, in px
  const radius = useMemo(() => Math.hypot(window.innerWidth, window.innerHeight) / 2 + 120, []);

  const finish = useCallback(() => {
    timers.current.forEach(clearTimeout);
    onReveal();
    onDone();
  }, [onReveal, onDone]);

  const enter = useCallback(() => {
    if (phaseRef.current !== 'gate') return;
    phaseRef.current = 'implode';
    setPhase('implode');
    try {
      playIntroSound({ riseEnd: RISE_END, boom: BOOM });
    } catch {
      /* no sound is fine; the animation still plays */
    }
    timers.current.push(
      window.setTimeout(() => {
        phaseRef.current = 'boom';
        setPhase('boom');
        onReveal();
        // Phones that support it get a physical kick on the hit
        if (navigator.vibrate) navigator.vibrate([90, 40, 160]);
      }, BOOM * 1000),
      window.setTimeout(onDone, DONE * 1000)
    );
  }, [onReveal, onDone]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') finish();
      else if ((e.key === 'Enter' || e.key === ' ') && phaseRef.current === 'gate') {
        e.preventDefault();
        enter();
      }
    };
    window.addEventListener('keydown', onKey);
    const pending = timers.current;
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      pending.forEach(clearTimeout);
    };
  }, [enter, finish]);

  const started = phase !== 'gate';
  const boomed = phase === 'boom';
  const hole = 'radial-gradient(circle at 50% 50%, transparent var(--r), #000 calc(var(--r) + 60px))';

  return (
    <motion.div
      className={`fixed inset-0 z-[100] overflow-hidden ${boomed ? 'pointer-events-none' : ''}`}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      role="dialog"
      aria-label="Intro"
      animate={started && !boomed ? { x: SHAKE_X.map((v) => v * 0.35), y: SHAKE_Y.map((v) => v * 0.35) } : { x: 0, y: 0 }}
      transition={started && !boomed ? { delay: IMPLODE, duration: SHAKE, ease: 'linear' } : { duration: 0.1 }}
    >
      {/* The void behind the landing page. At the detonation a hole tears
          open from the center and races outward to reveal the site. */}
      <motion.div
        className="absolute inset-0 bg-black"
        style={{ '--r': '0px', WebkitMaskImage: hole, maskImage: hole }}
        animate={boomed ? { '--r': `${radius}px` } : { '--r': '0px' }}
        transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* The landing page itself: it gets squeezed into the center point */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center overflow-hidden bg-bg"
        style={{ transformOrigin: '50% 50%' }}
        animate={
          started
            ? { scaleX: 0, scaleY: 0, borderRadius: '50%', filter: 'brightness(3.5)', opacity: 0 }
            : {}
        }
        // One continuous, accelerating motion per property. Height collapses a
        // little ahead of width, which is what makes it read as a pinch.
        transition={{
          scaleX: { duration: IMPLODE, ease: [0.55, 0, 0.75, 0.1] },
          scaleY: { duration: IMPLODE * 0.9, ease: [0.5, 0, 0.7, 0.15] },
          borderRadius: { duration: IMPLODE * 0.75, ease: [0.4, 0, 0.6, 1] },
          filter: { duration: IMPLODE, ease: [0.7, 0, 0.9, 0.4] },
          opacity: { duration: 0.18, delay: IMPLODE - 0.18, ease: 'linear' },
        }}
      >
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="ambient !absolute" aria-hidden="true" />
        <div className="relative">
          <Landing onEnter={enter} />
        </div>
      </motion.div>

      {/* The point of light: appears as the page collapses, trembles, then blows */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
        {started && (
          // Nested layers so each motion stays smooth on its own:
          // appear, then swell, then tremble, then the core blows outward
          <motion.div
            key="core"
            className="col-start-1 row-start-1"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: IMPLODE * 0.72, duration: IMPLODE * 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              initial={{ scale: 1 }}
              animate={{ scale: 1.9 }}
              transition={{ delay: IMPLODE, duration: SHAKE, ease: [0.5, 0, 0.9, 0.5] }}
            >
              <motion.div
                initial={{ x: 0, y: 0 }}
                animate={{ x: SHAKE_X, y: SHAKE_Y }}
                transition={{ delay: IMPLODE, duration: SHAKE, ease: 'linear' }}
              >
                <motion.div
                  className="h-3 w-3 rounded-full bg-white"
                  style={{
                    boxShadow:
                      '0 0 12px 4px rgb(255 255 255 / 0.9), 0 0 40px 14px rgb(var(--accent) / 0.85), 0 0 120px 40px rgb(var(--accent-2) / 0.45)',
                  }}
                  animate={boomed ? { scale: 70, opacity: 0 } : { scale: 1, opacity: 1 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        )}

        {boomed && (
          <>
            {/* Flash */}
            <motion.div
              className="col-start-1 row-start-1 h-full w-full"
              style={{ background: 'radial-gradient(circle at 50% 50%, rgb(255 255 255 / 0.95), rgb(var(--accent) / 0.5) 35%, transparent 70%)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.7, times: [0, 0.08, 1], ease: 'easeOut' }}
            />
            {/* Shockwaves */}
            {[0, 0.12].map((d, i) => (
              <motion.div
                key={d}
                className="col-start-1 row-start-1 h-10 w-10 rounded-full border-2"
                style={{
                  borderColor: i === 0 ? 'rgb(var(--accent))' : 'rgb(var(--accent-2))',
                  boxShadow: '0 0 30px rgb(var(--accent) / 0.6), inset 0 0 30px rgb(var(--accent) / 0.4)',
                }}
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: (radius * 2.2) / 40, opacity: 0 }}
                transition={{ duration: 1.2 + d * 2, delay: d, ease: [0.16, 1, 0.3, 1] }}
              />
            ))}
            {/* Particles */}
            {PARTICLES.map((p, i) => (
              <motion.span
                key={i}
                className="col-start-1 row-start-1 rounded-full"
                style={{
                  width: p.size,
                  height: p.size,
                  background: p.alt ? 'rgb(var(--accent))' : 'rgb(var(--accent-2))',
                  boxShadow: `0 0 10px ${p.alt ? 'rgb(var(--accent))' : 'rgb(var(--accent-2))'}`,
                }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1.5 }}
                animate={{ x: `${p.x}vmax`, y: `${p.y}vmax`, opacity: 0, scale: 0.5 }}
                transition={{ duration: p.duration, delay: p.delay, ease: [0.12, 0.8, 0.3, 1] }}
              />
            ))}
          </>
        )}
      </div>

      {!boomed && (
        <button
          type="button"
          onClick={finish}
          className="absolute bottom-6 right-6 rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted transition-colors hover:text-ink"
        >
          Skip intro
        </button>
      )}
    </motion.div>
  );
}
