import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'framer-motion';
import { data } from '../data/content';
import { trackSpot } from '../utils';
import { ArrowRight, ArrowUpRight, CloseIcon, GitHubIcon } from './Icons';
import { ease, rise, Section, stagger } from './Motion';

function Links({ project, size = 'sm' }) {
  const cls =
    size === 'lg'
      ? 'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium'
      : 'inline-flex items-center gap-1.5 text-sm';
  return (
    <div className="flex flex-wrap items-center gap-3">
      {project.live && (
        <a
          href={project.live}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={`${cls} ${size === 'lg' ? 'bg-accent text-onaccent' : 'text-accent hover:underline'}`}
        >
          Live demo <ArrowUpRight width={15} height={15} />
        </a>
      )}
      {project.github && (
        <a
          href={project.github}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={`${cls} ${size === 'lg' ? 'hairline border text-ink' : 'text-muted hover:text-ink'}`}
        >
          <GitHubIcon width={15} height={15} /> Code
        </a>
      )}
    </div>
  );
}

/* Card that tilts slightly toward the cursor */
function ProjectCard({ project, index, onOpen }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 200, damping: 20 });
  const ry = useSpring(0, { stiffness: 200, damping: 20 });

  const onMove = (e) => {
    trackSpot(e);
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 6);
    rx.set(-py * 6);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.li variants={rise} className={project.featured ? 'md:col-span-2' : ''} style={{ perspective: 1200 }}>
      <motion.article
        ref={ref}
        layoutId={`project-${index}`}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={onOpen}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className="spot hairline group flex h-full cursor-pointer flex-col rounded-3xl border bg-surface/70 p-6 md:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, '0')}</span>
          {project.featured && (
            <span className="rounded-full bg-accent/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
              Featured
            </span>
          )}
        </div>

        <motion.h3
          layoutId={`project-title-${index}`}
          className={`mt-6 font-semibold tracking-tight ${project.featured ? 'text-3xl md:text-4xl' : 'text-2xl'}`}
        >
          {project.name}
        </motion.h3>
        <p
          className={`mt-4 leading-relaxed text-muted ${project.featured ? 'max-w-2xl text-base md:text-lg' : 'line-clamp-4 text-[15px]'}`}
        >
          {project.description}
        </p>

        <ul className="mt-6 flex flex-wrap gap-2">
          {project.tech.map((t) => (
            <li key={t} className="hairline rounded-full border px-3 py-1 font-mono text-[11px] text-muted">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-4 pt-8">
          <Links project={project} />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
            className="inline-flex items-center gap-1.5 text-sm text-ink"
            aria-label={`Read more about ${project.name}`}
          >
            Details
            <ArrowRight width={15} height={15} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </motion.article>
    </motion.li>
  );
}

function ProjectModal({ project, index, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  // Rendered into <body> so the modal isn't positioned relative to the
  // animated (transformed) section it was opened from
  return createPortal(
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 md:p-8">
      <motion.div
        className="absolute inset-0 bg-bg/70 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.article
        layoutId={`project-${index}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="hairline relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border bg-elevated p-7 shadow-2xl shadow-black/40 md:p-10"
        transition={{ duration: 0.5, ease }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="hairline absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full border bg-surface text-muted hover:text-ink"
          aria-label="Close project details"
        >
          <CloseIcon />
        </button>

        <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, '0')}</span>
        <motion.h3
          id="project-modal-title"
          layoutId={`project-title-${index}`}
          className="mt-4 pr-12 text-3xl font-semibold tracking-tight md:text-4xl"
        >
          {project.name}
        </motion.h3>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 0.2, duration: 0.5, ease } }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
        >
          <p className="mt-5 text-lg leading-relaxed text-muted">{project.description}</p>

          <h4 className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">Highlights</h4>
          <ul className="mt-4 space-y-3">
            {project.bullets.map((b) => (
              <li key={b} className="flex gap-3 leading-relaxed text-ink/85">
                <span className="mt-[0.65em] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <h4 className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">Stack</h4>
          <ul className="mt-4 flex flex-wrap gap-2">
            {project.tech.map((t) => (
              <li key={t} className="rounded-full bg-accent/10 px-3 py-1 font-mono text-xs text-accent">
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <Links project={project} size="lg" />
          </div>
        </motion.div>
      </motion.article>
    </div>,
    document.body
  );
}

export default function Projects() {
  const [openIndex, setOpenIndex] = useState(null);
  const close = useRef(() => setOpenIndex(null)).current;

  return (
    <Section id="projects" index="03" kicker="Projects" title="Things I've" accent="built.">
      <motion.ul
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        className="grid gap-4 md:grid-cols-2 md:gap-5"
      >
        {data.projects.map((p, i) => (
          <ProjectCard key={p.name} project={p} index={i} onOpen={() => setOpenIndex(i)} />
        ))}
      </motion.ul>

      <AnimatePresence>
        {openIndex !== null && (
          <ProjectModal key={openIndex} project={data.projects[openIndex]} index={openIndex} onClose={close} />
        )}
      </AnimatePresence>
    </Section>
  );
}
