import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

export const ease = [0.22, 1, 0.36, 1];

/* Fades and lifts children into view once, as they scroll in */
export function Reveal({ children, delay = 0, y = 28, className = '', as = 'div' }) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, ease, delay }}
    >
      {children}
    </Comp>
  );
}

/* Container + item variants for staggered lists */
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
export const rise = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

/*
  Section wrapper. As a section scrolls into view, its content eases up,
  un-blurs and scales from 96% to 100%, tied directly to scroll position.
  This is what makes moving between sections feel continuous instead of
  just "the next block of the page".
*/
export function Section({ id, index, kicker, title, accent, children, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.3'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const y = useTransform(progress, [0, 1], [90, 0]);
  const scale = useTransform(progress, [0, 1], [0.96, 1]);
  const opacity = useTransform(progress, [0, 0.6, 1], [0, 0.85, 1]);
  const blur = useTransform(progress, [0, 1], [8, 0]);
  const filter = useTransform(blur, (b) => (b < 0.05 ? 'none' : `blur(${b.toFixed(2)}px)`));
  const lineScale = useTransform(progress, [0.3, 1], [0, 1]);

  return (
    <section id={id} ref={ref} className={`relative z-10 py-20 md:py-28 ${className}`}>
      <motion.div
        style={reduce ? undefined : { y, scale, opacity, filter }}
        className="mx-auto max-w-page px-6 md:px-10"
      >
        <header className="mb-12 md:mb-16">
          <div className="mb-4 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.2em] text-muted">
            <span className="text-accent">{index}</span>
            <motion.span
              style={reduce ? undefined : { scaleX: lineScale }}
              className="hairline-bg h-px w-16 origin-left"
            />
            <span>{kicker}</span>
          </div>
          <h2 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">
            {title} {accent && <span className="font-serif font-normal italic text-muted">{accent}</span>}
          </h2>
        </header>
        {children}
      </motion.div>
    </section>
  );
}

/* Buttons that lean toward the cursor */
export function Magnetic({ children, strength = 0.35, className = '' }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 250, damping: 18 });
  const y = useSpring(0, { stiffness: 250, damping: 18 });

  const onMove = (e) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ x, y }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
