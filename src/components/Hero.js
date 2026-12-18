import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { data } from '../data/content';
import { useUI } from '../context';
import { scrollToId } from '../utils';
import HeroField from './HeroField';
import { ease, Magnetic } from './Motion';
import { ArrowRight, GitHubIcon, LinkedInIcon, MailIcon } from './Icons';

function SplitName({ text, delay = 0, className = '', play }) {
  return (
    <span className={`block overflow-hidden pb-[0.08em] ${className}`} aria-hidden="true">
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: '110%', rotate: 6 }}
          animate={play ? { y: '0%', rotate: 0 } : undefined}
          transition={{ duration: 0.9, ease, delay: delay + i * 0.035 }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

function RoleRotator({ roles }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return undefined;
    const id = window.setInterval(() => setI((n) => (n + 1) % roles.length), 2600);
    return () => window.clearInterval(id);
  }, [roles.length, reduce]);

  // The words share one grid cell and the wrapper aligns on the text
  // baseline, so they line up with "I build" in every browser and font.
  // clip-path hides words sliding in and out without affecting layout.
  return (
    <span className="relative inline-grid align-baseline" style={{ clipPath: 'inset(0 -0.6em)' }}>
      <AnimatePresence initial={false}>
        <motion.span
          key={roles[i]}
          style={{ gridArea: '1 / 1' }}
          className="text-gradient whitespace-nowrap font-medium"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.55, ease }}
        >
          {roles[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

const fadeUp = (delay, play) => ({
  initial: { opacity: 0, y: 20 },
  animate: play ? { opacity: 1, y: 0 } : undefined,
  transition: { duration: 0.8, ease, delay },
});

export default function Hero() {
  const reduce = useReducedMotion();
  const { heroReady: play } = useUI();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 700], [0, -140]);
  const opacity = useTransform(scrollY, [0, 520], [1, 0]);
  const scale = useTransform(scrollY, [0, 700], [1, 0.94]);
  const [first, ...rest] = data.name.split(' ');

  return (
    <section id="top" className="relative z-10 flex min-h-[100svh] items-center overflow-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <HeroField />

      <motion.div
        style={reduce ? undefined : { y, opacity, scale }}
        className="relative mx-auto w-full max-w-page px-6 pb-16 pt-32 md:px-10"
      >
        <motion.div {...fadeUp(0.1, play)} className="mb-8">
          <span className="hairline inline-flex items-center gap-2.5 rounded-full border bg-surface/60 px-3.5 py-1.5 font-mono text-xs text-muted backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-accent" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {data.current.role} @ <span className="text-ink">{data.current.company}</span>
          </span>
        </motion.div>

        <h1 className="text-[clamp(3.4rem,11.5vw,9.5rem)] font-semibold leading-[0.9] tracking-[-0.045em]">
          <span className="sr-only">{data.name}</span>
          <SplitName text={first} delay={0.2} play={play} />
          <SplitName text={rest.join(' ')} delay={0.45} className="text-gradient" play={play} />
        </h1>

        <motion.p {...fadeUp(0.9, play)} className="mt-8 text-2xl leading-[1.3] tracking-tight text-ink md:text-3xl">
          I build <RoleRotator roles={data.roles} />
        </motion.p>

        <motion.p {...fadeUp(1.05, play)} className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">
          {data.tagline}
        </motion.p>

        <motion.div {...fadeUp(1.2, play)} className="mt-10 flex flex-wrap items-center gap-4">
          <Magnetic>
            <button
              type="button"
              onClick={() => scrollToId('projects')}
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-onaccent shadow-[0_0_40px_-8px_rgb(var(--accent)/0.6)] transition-transform active:scale-95"
            >
              See my work
              <ArrowRight className="transition-transform group-hover:translate-x-1" />
            </button>
          </Magnetic>
          <Magnetic>
            <button
              type="button"
              onClick={() => scrollToId('contact')}
              className="hairline inline-flex items-center gap-2 rounded-full border bg-surface/50 px-6 py-3 text-sm font-medium text-ink backdrop-blur transition-colors hover:border-accent/60"
            >
              Get in touch
            </button>
          </Magnetic>
          <div className="ml-1 flex items-center gap-1">
            {[
              { href: data.github, label: 'GitHub', Icon: GitHubIcon },
              { href: data.linkedin, label: 'LinkedIn', Icon: LinkedInIcon },
              { href: `mailto:${data.email}`, label: 'Email', Icon: MailIcon },
            ].map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-full text-muted transition-colors hover:bg-surface hover:text-accent"
              >
                <Icon />
              </a>
            ))}
          </div>
        </motion.div>
      </motion.div>

      <motion.button
        type="button"
        onClick={() => scrollToId('about')}
        initial={{ opacity: 0 }}
        animate={play ? { opacity: 1 } : undefined}
        transition={{ delay: 1.8, duration: 1 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-muted md:flex"
        aria-label="Scroll to about section"
      >
        Scroll
        <span className="hairline relative h-12 w-px overflow-hidden border-l">
          <motion.span
            className="absolute left-[-1px] top-0 h-4 w-px bg-accent"
            animate={reduce ? undefined : { y: [-16, 48] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </motion.button>
    </section>
  );
}
