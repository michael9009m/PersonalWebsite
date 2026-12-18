import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { data } from '../data/content';
import { playIntroSound } from '../introSound';
import { ArrowRight, SoundIcon } from './Icons';
import { ease } from './Motion';

/*
  Landing screen + intro. After "Enter", nine puzzle tiles fly in and snap
  together into the MM monogram, two deep hits land, and the screen splits
  open onto the site. Everything is keyed to one timeline so the sound and
  the animation stay in sync.
*/

// Seconds after the click
const TILE_START = 0.1;
const TILE_STAGGER = 0.07;
const TILE_DURATION = 0.7;
const HIT_1 = 1.42;
const HIT_2 = 2.08;
const REVEAL = 3.15;
const DONE = 4.05;

const ORDER = [4, 0, 8, 2, 6, 1, 7, 3, 5]; // which tile lands 1st, 2nd, ...
const SCATTER = [
  [-38, -30, -140],
  [30, -36, 120],
  [42, 8, -90],
  [-44, 14, 160],
  [0, 40, -200],
  [-24, 38, 80],
  [26, 34, -60],
  [36, -10, 200],
  [-8, -42, 100],
];
const landTime = (order) => TILE_START + order * TILE_STAGGER + TILE_DURATION * 0.78;

function Monogram() {
  return (
    <div className="grid h-full w-full place-items-center rounded-[22%] bg-gradient-to-br from-accent to-accent2">
      <span className="font-mono font-semibold tracking-tight text-onaccent" style={{ fontSize: 'calc(var(--size) * 0.34)' }}>
        MM
      </span>
    </div>
  );
}

function Puzzle() {
  const D = HIT_2 + 0.7;
  const t = (s) => Math.min(1, s / D);
  return (
    <div className="relative" style={{ width: 'var(--size)', height: 'var(--size)' }}>
      {/* Glow that swells on each hit */}
      <motion.div
        className="absolute -inset-10 rounded-full bg-gradient-to-br from-accent to-accent2 blur-3xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0, 0.35, 0.15, 0.75, 0.4] }}
        transition={{ duration: D, times: [0, t(HIT_1), t(HIT_1 + 0.1), t(HIT_1 + 0.5), t(HIT_2 + 0.1), 1] }}
        aria-hidden="true"
      />
      {/* Shockwave on the second hit */}
      <motion.div
        className="absolute inset-0 rounded-[22%] border-2 border-accent"
        initial={{ opacity: 0, scale: 1 }}
        animate={{ opacity: [0, 0.9, 0], scale: [1, 1.05, 2.4] }}
        transition={{ duration: 1.1, delay: HIT_2, ease: 'easeOut', times: [0, 0.05, 1] }}
        aria-hidden="true"
      />
      <motion.div
        className="absolute inset-0"
        animate={{ scale: [1, 1, 1.06, 1, 1.13, 1.03] }}
        transition={{ duration: D, times: [0, t(HIT_1), t(HIT_1 + 0.08), t(HIT_1 + 0.45), t(HIT_2 + 0.08), 1], ease: 'easeOut' }}
      >
        {Array.from({ length: 9 }).map((_, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const order = ORDER.indexOf(i);
          const [sx, sy, sr] = SCATTER[i];
          return (
            <motion.div
              key={i}
              className="absolute overflow-hidden"
              style={{ left: `${col * 33.3333}%`, top: `${row * 33.3333}%`, width: '33.34%', height: '33.34%' }}
              initial={{ x: `${sx}vw`, y: `${sy}vh`, rotate: sr, opacity: 0, scale: 0.5 }}
              animate={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
              transition={{ duration: TILE_DURATION, delay: TILE_START + order * TILE_STAGGER, ease: [0.34, 1.35, 0.64, 1] }}
            >
              <div className="absolute" style={{ width: '300%', height: '300%', left: `${-col * 100}%`, top: `${-row * 100}%` }}>
                <Monogram />
              </div>
              {/* Seams between tiles, which disappear when the puzzle locks */}
              <motion.div
                className="absolute inset-0 border border-black/25"
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ delay: HIT_1, duration: 0.2 }}
              />
            </motion.div>
          );
        })}
        {/* Once the puzzle locks, a solid copy covers the tile seams */}
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: HIT_1, duration: 0.12 }}
        >
          <Monogram />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default function Intro({ onReveal, onDone }) {
  const [phase, setPhase] = useState('gate'); // gate -> play -> reveal
  const phaseRef = useRef('gate');
  const timers = useRef([]);

  const finish = useCallback(() => {
    timers.current.forEach(clearTimeout);
    onReveal();
    onDone();
  }, [onReveal, onDone]);

  const enter = useCallback(() => {
    if (phaseRef.current !== 'gate') return;
    phaseRef.current = 'play';
    setPhase('play');
    try {
      playIntroSound({ tiles: ORDER.map((_, order) => landTime(order)), hit1: HIT_1, hit2: HIT_2 });
    } catch {
      /* no sound is fine; the animation still plays */
    }
    timers.current.push(
      window.setTimeout(() => {
        phaseRef.current = 'reveal';
        setPhase('reveal');
        onReveal();
      }, REVEAL * 1000),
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

  const split = { duration: 0.9, ease: [0.76, 0, 0.24, 1] };

  return (
    <motion.div
      className="fixed inset-0 z-[100]"
      style={{ '--size': 'clamp(150px, 34vw, 230px)' }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      role="dialog"
      aria-label="Intro"
    >
      {/* Two halves that split apart to reveal the site */}
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 bg-bg"
        animate={{ y: phase === 'reveal' ? '-100%' : '0%' }}
        transition={split}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-bg"
        animate={{ y: phase === 'reveal' ? '100%' : '0%' }}
        transition={split}
      />

      <div className="absolute inset-0 grid place-items-center">
        <AnimatePresence>
          {phase === 'gate' && (
            <motion.div
              key="gate"
              className="col-start-1 row-start-1 flex flex-col items-center px-6 text-center"
              exit={{ opacity: 0, scale: 0.96, filter: 'blur(6px)', transition: { duration: 0.3 } }}
            >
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
                onClick={enter}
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
            </motion.div>
          )}
        </AnimatePresence>

        {phase !== 'gate' && (
          <motion.div
            key="play"
            className="col-start-1 row-start-1 flex flex-col items-center"
            animate={phase === 'reveal' ? { opacity: 0, scale: 0.9, filter: 'blur(8px)' } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease }}
          >
            <Puzzle />
            <motion.p
              className="mt-12 font-mono text-xs uppercase text-ink md:text-sm"
              initial={{ opacity: 0, letterSpacing: '0.7em' }}
              animate={{ opacity: 1, letterSpacing: '0.38em' }}
              transition={{ delay: HIT_2, duration: 1.1, ease }}
            >
              {data.name}
            </motion.p>
          </motion.div>
        )}
      </div>

      {phase !== 'reveal' && (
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
