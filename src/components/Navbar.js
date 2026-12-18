import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { useUI } from '../context';
import { isMac, scrollToId, sections } from '../utils';
import { CloseIcon, MenuIcon, SearchIcon } from './Icons';
import { ease } from './Motion';
import ThemePicker from './ThemePicker';

function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    const onTop = () => window.scrollY < 200 && setActive(null);
    window.addEventListener('scroll', onTop, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onTop);
    };
  }, [ids]);
  return active;
}

const ids = sections.map((s) => s.id);

export default function Navbar() {
  const { setPaletteOpen } = useUI();
  const active = useActiveSection(ids);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mac, setMac] = useState(true);

  useEffect(() => setMac(isMac()), []);

  // Hide the bar while scrolling down, bring it back on the way up
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);
    setHidden(latest > prev && latest > 240 && !menuOpen);
  });

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const go = (id) => {
    setMenuOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <motion.div
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-accent to-accent2"
        aria-hidden="true"
      />

      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden ? -96 : 0, opacity: 1 }}
        transition={{ duration: 0.45, ease }}
        className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:px-6"
      >
        <nav
          className={`mx-auto flex max-w-page items-center justify-between rounded-full border px-2 py-2 transition-all duration-500 ${
            scrolled ? 'hairline bg-bg/70 shadow-lg shadow-black/10 backdrop-blur-xl' : 'border-transparent'
          }`}
          aria-label="Main"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group flex items-center gap-3 rounded-full pl-1 pr-3"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-accent font-mono text-xs font-medium text-onaccent transition-transform duration-500 group-hover:rotate-[360deg]">
              MM
            </span>
            <span className="hidden text-sm font-medium tracking-tight sm:block">Michael Martinez</span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(s.id);
                  }}
                  className={`relative block rounded-full px-4 py-2 text-sm transition-colors ${
                    active === s.id ? 'text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active === s.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="hairline absolute inset-0 -z-10 rounded-full border bg-surface"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  {s.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="hairline hidden h-10 items-center gap-2 rounded-full border bg-surface/60 pl-3 pr-2 text-sm text-muted transition-colors hover:text-ink sm:flex"
              aria-label="Open command menu"
            >
              <SearchIcon width={16} height={16} />
              <kbd className="hairline rounded-md border bg-bg/60 px-1.5 py-0.5 font-mono text-[11px]">
                {mac ? '⌘K' : 'Ctrl K'}
              </kbd>
            </button>
            <ThemePicker />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="hairline grid h-10 w-10 place-items-center rounded-full border bg-surface/60 md:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: 'circle(0% at 92% 6%)' }}
            animate={{ clipPath: 'circle(150% at 92% 6%)' }}
            exit={{ clipPath: 'circle(0% at 92% 6%)' }}
            transition={{ duration: 0.6, ease }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-bg px-8 md:hidden"
          >
            <ul className="space-y-2">
              {sections.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.5, ease }}
                >
                  <button
                    type="button"
                    onClick={() => go(s.id)}
                    className="flex items-baseline gap-4 py-2 text-5xl font-semibold tracking-tight"
                  >
                    <span className="font-mono text-sm text-accent">0{i + 1}</span>
                    {s.label}
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
