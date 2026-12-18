import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { data } from '../data/content';
import { trackSpot } from '../utils';
import { ease, Section } from './Motion';

export default function Experience() {
  const listRef = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 100, damping: 30, mass: 0.4 });

  return (
    <Section id="experience" index="02" kicker="Experience" title="Where I've" accent="shipped.">
      <div ref={listRef} className="relative">
        {/* Timeline rail that fills in as you scroll */}
        <div className="hairline-bg absolute bottom-2 left-[7px] top-2 w-px md:left-[calc(13rem+7px)]" aria-hidden="true" />
        <motion.div
          style={{ scaleY: reduce ? 1 : fill }}
          className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gradient-to-b from-accent to-accent2 md:left-[calc(13rem+7px)]"
          aria-hidden="true"
        />

        <ol className="space-y-10 md:space-y-14">
          {data.experience.map((job) => (
            <motion.li
              key={job.company}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.8, ease, delay: 0.05 }}
              className="relative grid gap-4 pl-10 md:grid-cols-[13rem_1fr] md:gap-0 md:pl-0"
            >
              <div className="font-mono text-xs uppercase tracking-wider text-muted md:pr-10 md:pt-7 md:text-right">
                <p className={job.current ? 'text-accent' : ''}>{job.dates}</p>
                <p className="mt-1 normal-case tracking-normal">{job.location}</p>
              </div>

              {/* Timeline node */}
              <span className="absolute left-0 top-1 md:left-[13rem] md:top-8" aria-hidden="true">
                <motion.span
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.25 }}
                  className="relative grid h-[15px] w-[15px] place-items-center rounded-full border-2 border-accent bg-bg"
                >
                  {job.current && <span className="pulse-ring absolute inset-0 rounded-full bg-accent/60" />}
                  <span className="h-[5px] w-[5px] rounded-full bg-accent" />
                </motion.span>
              </span>

              <article
                onPointerMove={trackSpot}
                className="spot hairline rounded-2xl border bg-surface/70 p-6 md:ml-10 md:p-8"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-xl font-semibold tracking-tight md:text-2xl">
                    {job.role} <span className="text-muted">·</span>{' '}
                    <span className="text-gradient">{job.company}</span>
                  </h3>
                  {job.current && (
                    <span className="rounded-full bg-accent/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
                      Now
                    </span>
                  )}
                </div>
                {job.team && <p className="mt-1 text-sm text-muted">{job.team}</p>}

                <ul className="mt-5 space-y-3">
                  {job.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                      <span className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-accent/80" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                {job.tags?.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {job.tags.map((t) => (
                      <li
                        key={t}
                        className="rounded-full bg-accent/10 px-3 py-1 font-mono text-[11px] text-accent"
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </motion.li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
