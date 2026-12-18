import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { data } from '../data/content';
import { useTheme, useUI } from '../context';
import { themes } from '../themes';
import { copyText, scrollToId, sections } from '../utils';
import { ArrowUpRight, CopyIcon, GitHubIcon, HashIcon, LinkedInIcon, MailIcon, PlayIcon, SearchIcon } from './Icons';
import { ease } from './Motion';
import { Swatch } from './ThemePicker';

export default function CommandPalette() {
  const { paletteOpen: open, setPaletteOpen, notify, replayIntro } = useUI();
  const { theme, setTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const close = () => setPaletteOpen(false);

  const items = useMemo(
    () => [
      ...sections.map((s) => ({
        id: `go-${s.id}`,
        group: 'Navigate',
        label: s.label,
        icon: <HashIcon />,
        run: () => scrollToId(s.id),
      })),
      ...themes.map((t) => ({
        id: `theme-${t.id}`,
        group: 'Theme',
        label: `${t.name}`,
        hint: t.id === theme ? 'Current' : t.note,
        keywords: 'theme color dark light mode',
        icon: <Swatch colors={t.swatch} size="h-[18px] w-[18px]" />,
        run: () => setTheme(t.id),
      })),
      {
        id: 'copy-email',
        group: 'Contact',
        label: 'Copy email address',
        hint: data.email,
        icon: <CopyIcon />,
        run: async () => {
          if (await copyText(data.email)) notify('Email copied to clipboard');
        },
      },
      {
        id: 'send-email',
        group: 'Contact',
        label: 'Send an email',
        icon: <MailIcon />,
        run: () => {
          window.location.href = `mailto:${data.email}`;
        },
      },
      {
        id: 'replay-intro',
        group: 'Fun',
        label: 'Replay the intro',
        keywords: 'intro animation sound',
        icon: <PlayIcon />,
        run: replayIntro,
      },
      {
        id: 'github',
        group: 'Links',
        label: 'Open GitHub',
        icon: <GitHubIcon />,
        external: true,
        run: () => window.open(data.github, '_blank', 'noopener'),
      },
      {
        id: 'linkedin',
        group: 'Links',
        label: 'Open LinkedIn',
        icon: <LinkedInIcon />,
        external: true,
        run: () => window.open(data.linkedin, '_blank', 'noopener'),
      },
    ],
    [theme, setTheme, notify, replayIntro]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((it) =>
      `${it.group} ${it.label} ${it.hint || ''} ${it.keywords || ''}`.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setIndex(0);
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [open]);

  useEffect(() => setIndex(0), [query]);

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${index}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  const run = (item) => {
    close();
    // let the palette start closing before scrolling or switching themes
    window.setTimeout(() => item.run(), 120);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && filtered[index]) {
      e.preventDefault();
      run(filtered[index]);
    } else if (e.key === 'Escape') {
      close();
    }
  };

  let lastGroup = null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[14vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-bg/60 backdrop-blur-sm" onClick={close} aria-hidden="true" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command menu"
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.25, ease }}
            className="hairline relative w-full max-w-xl overflow-hidden rounded-2xl border bg-elevated/95 shadow-2xl shadow-black/40 backdrop-blur-xl"
            onKeyDown={onKeyDown}
          >
            <div className="hairline flex items-center gap-3 border-b px-4">
              <SearchIcon className="text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a section, switch theme, get in touch..."
                className="h-14 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
                aria-label="Search commands"
                role="combobox"
                aria-expanded="true"
                aria-controls="command-list"
                aria-activedescendant={filtered[index] ? `cmd-${filtered[index].id}` : undefined}
              />
              <kbd className="hairline rounded-md border px-1.5 py-0.5 font-mono text-[11px] text-muted">esc</kbd>
            </div>

            <ul id="command-list" ref={listRef} role="listbox" className="max-h-[52vh] overflow-y-auto p-2">
              {filtered.length === 0 && (
                <li className="px-3 py-10 text-center text-sm text-muted">No results for “{query}”</li>
              )}
              {filtered.map((item, i) => {
                const showGroup = item.group !== lastGroup;
                lastGroup = item.group;
                return (
                  <li key={item.id}>
                    {showGroup && (
                      <p className="px-3 pb-1.5 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                        {item.group}
                      </p>
                    )}
                    <button
                      type="button"
                      id={`cmd-${item.id}`}
                      role="option"
                      aria-selected={i === index}
                      data-index={i}
                      onMouseMove={() => setIndex(i)}
                      onClick={() => run(item)}
                      className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                        i === index ? 'text-ink' : 'text-muted'
                      }`}
                    >
                      {i === index && (
                        <motion.span
                          layoutId="cmd-highlight"
                          className="absolute inset-0 -z-10 rounded-xl bg-surface"
                          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                        />
                      )}
                      <span className={i === index ? 'text-accent' : ''}>{item.icon}</span>
                      <span className="flex-1">{item.label}</span>
                      {item.hint && <span className="truncate text-xs text-muted">{item.hint}</span>}
                      {item.external && <ArrowUpRight width={14} height={14} />}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="hairline flex items-center gap-4 border-t px-4 py-2.5 font-mono text-[11px] text-muted">
              <span>↑↓ navigate</span>
              <span>↵ select</span>
              <span className="ml-auto">T cycles themes</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
