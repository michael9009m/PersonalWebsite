import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ThemeProvider, UIProvider, useTheme, useUI } from './context';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Contact from './components/Contact';
import CommandPalette from './components/CommandPalette';
import Intro from './components/Intro';

function useGlobalShortcuts() {
  const { setPaletteOpen, introOpen } = useUI();
  const { cycleTheme } = useTheme();

  useEffect(() => {
    if (introOpen) return undefined;
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 't') {
        cycleTheme();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setPaletteOpen, cycleTheme, introOpen]);
}

/* Soft glow that follows the cursor across the whole page (mouse only) */
function useCursorGlow() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    const root = document.documentElement;
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        root.style.setProperty('--mx', `${e.clientX}px`);
        root.style.setProperty('--my', `${e.clientY}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);
}

function Toast() {
  const { toast } = useUI();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            className="hairline rounded-full border bg-elevated px-5 py-3 text-sm text-ink shadow-xl shadow-black/30"
          >
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-accent" />
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Site() {
  const { introOpen, heroReady, revealSite, finishIntro } = useUI();
  // When the page loads behind the intro, it starts zoomed in and blurred,
  // then slams into place with a short camera shake at the detonation
  const [fromIntro] = useState(introOpen);
  useGlobalShortcuts();
  useCursorGlow();

  return (
    <div className="relative min-h-screen">
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-onaccent"
      >
        Skip to content
      </a>
      <div className="ambient" aria-hidden="true" />
      <div className="cursor-glow" aria-hidden="true" />
      <Navbar />
      <motion.main
        initial={fromIntro ? { scale: 1.15, filter: 'blur(12px)' } : false}
        animate={
          fromIntro && heroReady
            ? { scale: 1, filter: 'blur(0px)', x: [0, -9, 8, -5, 3, -1, 0], transitionEnd: { filter: 'none' } }
            : undefined
        }
        transition={{ scale: { duration: 1.3, ease: [0.16, 1, 0.3, 1] }, filter: { duration: 0.9 }, x: { duration: 0.6 } }}
      >
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Contact />
      </motion.main>
      <CommandPalette />
      <Toast />
      <AnimatePresence>
        {introOpen && <Intro key="intro" onReveal={revealSite} onDone={finishIntro} />}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <UIProvider>
          <Site />
        </UIProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
