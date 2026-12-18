import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { data } from '../data/content';
import { trackSpot } from '../utils';
import { Reveal, rise, Section, stagger } from './Motion';

function Counter({ value, suffix }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);

  useEffect(() => {
    if (!inView || reduce) return undefined;
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setN(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {n}
      <span className="text-accent">{suffix}</span>
    </span>
  );
}

export default function About() {
  const { education, certifications } = data;
  return (
    <Section id="about" index="01" kicker="About" title="I see software" accent="as a puzzle.">
      <div className="grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div className="space-y-6 text-lg leading-relaxed text-muted md:text-xl">
          {data.about.map((p, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <p className={i === 0 ? 'text-ink' : ''}>{p}</p>
            </Reveal>
          ))}

          <Reveal delay={0.25} className="flex flex-wrap gap-3 pt-4">
            {certifications.map((c) => (
              <span
                key={c}
                className="hairline inline-flex items-center gap-2 rounded-full border bg-surface px-4 py-2 text-sm text-ink"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {c}
              </span>
            ))}
            <span className="hairline inline-flex items-center gap-2 rounded-full border bg-surface px-4 py-2 text-sm text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-accent2" />
              {education.degree}, {education.school}
            </span>
          </Reveal>
        </div>

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-2 gap-3 self-start md:gap-4"
        >
          {data.stats.map((s) => (
            <motion.li
              key={s.label}
              variants={rise}
              onPointerMove={trackSpot}
              className="spot hairline rounded-2xl border bg-surface/70 p-5 md:p-7"
            >
              <p className="text-4xl font-semibold tracking-tight md:text-5xl">
                <Counter value={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-3 text-sm leading-snug text-muted">{s.label}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </Section>
  );
}
