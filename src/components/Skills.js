import { motion } from 'framer-motion';
import { data } from '../data/content';
import { trackSpot } from '../utils';
import { rise, Section, stagger } from './Motion';

function Marquee({ items, reverse, duration }) {
  const loop = [...items, ...items];
  return (
    <div className="marquee overflow-hidden py-2" aria-hidden="true">
      <div className={`marquee-track gap-3 ${reverse ? 'reverse' : ''}`} style={{ '--duration': duration }}>
        {loop.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="hairline mr-3 whitespace-nowrap rounded-full border bg-surface/60 px-5 py-2.5 text-sm text-ink"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Skills() {
  const all = data.skills.flatMap((s) => s.items);
  const half = Math.ceil(all.length / 2);

  return (
    <Section id="skills" index="04" kicker="Skills" title="The" accent="toolkit.">
      <div className="-mx-6 mb-14 space-y-1 md:-mx-10">
        <Marquee items={all.slice(0, half)} duration="45s" />
        <Marquee items={all.slice(half)} duration="50s" reverse />
      </div>

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {data.skills.map((group, gi) => (
          <motion.div
            key={group.category}
            variants={rise}
            onPointerMove={trackSpot}
            className="spot hairline rounded-2xl border bg-surface/70 p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-medium tracking-tight">{group.category}</h3>
              <span className="font-mono text-xs text-muted">0{gi + 1}</span>
            </div>
            <ul className="mt-5 flex flex-wrap gap-2">
              {group.items.map((s) => (
                <li key={s} className="rounded-lg bg-accent/10 px-2.5 py-1 font-mono text-xs text-accent">
                  {s}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </motion.div>
    </Section>
  );
}
