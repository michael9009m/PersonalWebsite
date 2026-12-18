import { useEffect, useState } from 'react';
import { data } from '../data/content';
import { useUI } from '../context';
import { copyText, isMac } from '../utils';
import { ArrowUpRight, CheckIcon, CopyIcon, GitHubIcon, LinkedInIcon } from './Icons';
import { Magnetic, Reveal, Section } from './Motion';

function LocalTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'America/Los_Angeles',
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time}</span>;
}

export default function Contact() {
  const { notify } = useUI();
  const [copied, setCopied] = useState(false);
  const [mac, setMac] = useState(true);
  useEffect(() => setMac(isMac()), []);

  const copy = async () => {
    if (await copyText(data.email)) {
      setCopied(true);
      notify('Email copied to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <Section id="contact" index="05" kicker="Contact" title="Got a hard problem?" accent="Let's solve it.">
        <Reveal>
          <p className="max-w-2xl text-lg leading-relaxed text-muted md:text-xl">
            I'm always up for talking about distributed systems, platform engineering, AI tooling, or whatever puzzle
            you're working on. The fastest way to reach me is email.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Magnetic strength={0.2}>
              <a
                href={`mailto:${data.email}`}
                className="group inline-flex items-center gap-3 rounded-full bg-accent px-7 py-4 text-base font-medium text-onaccent shadow-[0_0_60px_-12px_rgb(var(--accent)/0.7)] md:text-lg"
              >
                {data.email}
                <ArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={copy}
              className="hairline inline-flex items-center justify-center gap-2 rounded-full border bg-surface/60 px-5 py-4 text-sm text-muted transition-colors hover:text-ink"
            >
              {copied ? <CheckIcon className="text-accent" /> : <CopyIcon />}
              {copied ? 'Copied' : 'Copy email'}
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.2} className="mt-10 flex flex-wrap gap-3">
          {[
            { href: data.linkedin, label: 'LinkedIn', Icon: LinkedInIcon },
            { href: data.github, label: 'GitHub', Icon: GitHubIcon },
          ].map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="hairline group inline-flex items-center gap-2.5 rounded-full border px-5 py-3 text-sm text-ink transition-colors hover:border-accent/60"
            >
              <Icon /> {label}
              <ArrowUpRight width={14} height={14} className="text-muted transition-colors group-hover:text-accent" />
            </a>
          ))}
        </Reveal>
      </Section>

      <footer className="relative z-10">
        <div className="hairline mx-auto flex max-w-page flex-col gap-4 border-t px-6 py-10 font-mono text-xs text-muted md:flex-row md:items-center md:justify-between md:px-10">
          <p>
            © {new Date().getFullYear()} {data.name}. Designed and built from scratch with React, Tailwind and Framer
            Motion.
          </p>
          <p className="flex items-center gap-4">
            <span>
              {data.location} · <LocalTime />
            </span>
            <span className="hidden md:inline">
              <kbd className="text-ink">{mac ? '⌘K' : 'Ctrl K'}</kbd> menu · <kbd className="text-ink">T</kbd> theme
            </span>
          </p>
        </div>
      </footer>
    </>
  );
}
