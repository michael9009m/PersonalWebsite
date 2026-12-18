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

function Credential({ label, title, detail, extra, dot }) {
  return (
    <div onPointerMove={trackSpot} className="spot hairline rounded-2xl border bg-surface/70 p-5 md:p-6">
      <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        {label}
      </p>
      <p className="mt-3 text-lg font-medium leading-snug tracking-tight text-ink md:text-xl">{title}</p>
      {detail && <p className="mt-1.5 text-sm leading-snug text-muted md:text-[15px]">{detail}</p>}
      {extra && <p className="mt-1 text-sm leading-snug text-muted md:text-[15px]">{extra}</p>}
    </div>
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

          <Reveal delay={0.25} className="grid gap-3 pt-4 sm:grid-cols-2">
            {certifications.map((c) => (
              <Credential key={c} label="Certification" title={c} detail="Amazon Web Services" dot="bg-accent" />
            ))}
            <Credential
              label="Education"
              title={education.degree}
              detail={education.school}
              extra={education.note}
              dot="bg-accent2"
            />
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
