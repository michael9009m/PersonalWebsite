import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { themes, themeIds } from './themes';

/* ------------------------------------------------------------------
   Theme
   ------------------------------------------------------------------ */
const ThemeContext = createContext(null);

function readInitialTheme() {
  // public/index.html sets data-theme before React loads, so there is no flash
  const t = document.documentElement.dataset.theme;
  return themeIds.includes(t) ? t : 'midnight';
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readInitialTheme);
  // Where the theme is heading, even mid-animation, so rapid switches stay in order
  const target = useRef(theme);
  const running = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* storage can be blocked; the theme still works for this visit */
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    const current = themes.find((t) => t.id === theme);
    if (meta && current) meta.setAttribute('content', current.swatch[0]);
  }, [theme]);

  // origin = { x, y } in viewport pixels; the new theme expands from there
  const setTheme = useCallback((next, origin) => {
    const root = document.documentElement;
    if (!themeIds.includes(next) || next === target.current) return;
    target.current = next;
    running.current?.skipTransition();

    const apply = () => {
      root.dataset.theme = next;
      flushSync(() => setThemeState(next));
    };

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) {
      root.classList.add('theme-fade');
      apply();
      window.setTimeout(() => root.classList.remove('theme-fade'), 500);
      return;
    }

    const x = origin?.x ?? window.innerWidth / 2;
    const y = origin?.y ?? window.innerHeight / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(apply);
    running.current = transition;
    transition.finished.catch(() => {}).finally(() => {
      if (running.current === transition) running.current = null;
    });
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      })
      .catch(() => {});
  }, []);

  const cycleTheme = useCallback(
    (origin) => {
      const i = themeIds.indexOf(target.current);
      setTheme(themeIds[(i + 1) % themeIds.length], origin);
    },
    [setTheme]
  );

  const value = useMemo(() => ({ theme, setTheme, cycleTheme }), [theme, setTheme, cycleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

/* ------------------------------------------------------------------
   UI: command palette + toasts
   ------------------------------------------------------------------ */
const UIContext = createContext(null);

// The intro plays once per browser session, and never for people who
// have asked their system to reduce motion.
function shouldShowIntro() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return !sessionStorage.getItem('introSeen');
  } catch {
    return false;
  }
}

export function UIProvider({ children }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [introOpen, setIntroOpen] = useState(shouldShowIntro);
  // The hero waits for the intro to start revealing before it animates in
  const [heroReady, setHeroReady] = useState(() => !introOpen);

  const revealSite = useCallback(() => setHeroReady(true), []);
  const finishIntro = useCallback(() => {
    setIntroOpen(false);
    try {
      sessionStorage.setItem('introSeen', '1');
    } catch {
      /* ignore */
    }
  }, []);
  const replayIntro = useCallback(() => {
    window.scrollTo({ top: 0 });
    setIntroOpen(true);
  }, []);

  const notify = useCallback((message) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 2200);
  }, []);

  const value = useMemo(
    () => ({ paletteOpen, setPaletteOpen, toast, notify, introOpen, heroReady, revealSite, finishIntro, replayIntro }),
    [paletteOpen, toast, notify, introOpen, heroReady, revealSite, finishIntro, replayIntro]
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export const useUI = () => useContext(UIContext);
