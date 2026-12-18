import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../context';
import { themes } from '../themes';
import { CheckIcon, PaletteIcon } from './Icons';
import { ease } from './Motion';

export function Swatch({ colors, size = 'h-6 w-6' }) {
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full ring-1 ring-black/10 ${size}`}
      style={{ background: colors[0] }}
      aria-hidden="true"
    >
      <span
        className="absolute inset-0"
        style={{ background: `conic-gradient(from 210deg, ${colors[1]} 0 33%, ${colors[2]} 33% 58%, transparent 58%)` }}
      />
    </span>
  );
}

export default function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const current = themes.find((t) => t.id === theme);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => wrap.current && !wrap.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Change theme (current: ${current?.name})`}
        className="hairline flex h-10 items-center gap-2 rounded-full border bg-surface/60 pl-2.5 pr-3 text-muted transition-colors hover:text-ink"
      >
        <PaletteIcon />
        {current && <Swatch colors={current.swatch} size="h-4 w-4" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22, ease }}
            className="hairline absolute right-0 top-12 w-60 origin-top-right rounded-2xl border bg-elevated/95 p-1.5 shadow-2xl shadow-black/30 backdrop-blur-xl"
          >
            <p className="px-3 pb-1.5 pt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Theme</p>
            {themes.map((t) => (
              <button
                key={t.id}
                type="button"
                role="menuitemradio"
                aria-checked={t.id === theme}
                onClick={(e) => {
                  setTheme(t.id, { x: e.clientX, y: e.clientY });
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-surface"
              >
                <Swatch colors={t.swatch} />
                <span className="flex-1">
                  <span className="block text-ink">{t.name}</span>
                  <span className="block text-xs text-muted">{t.note}</span>
                </span>
                {t.id === theme && <CheckIcon className="text-accent" />}
              </button>
            ))}
            <p className="hairline mt-1 border-t px-3 pb-1.5 pt-2.5 text-[11px] text-muted">
              Tip: press <kbd className="font-mono text-ink">T</kbd> to cycle themes
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
