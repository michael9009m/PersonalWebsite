import { useEffect, useRef } from 'react';

/*
  Interactive dot field behind the hero.
  Each dot springs back to its grid position; the cursor pushes dots away
  and lights them up in the theme's accent colors. Colors are re-read
  whenever the theme changes. The loop pauses when the hero is off screen,
  and it renders a single static frame for reduced-motion users.
*/
const GAP = 26;
const RADIUS = 150;

function readRGB(name) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const parts = v.split(/\s+/).map(Number);
  return parts.length === 3 && parts.every((n) => !Number.isNaN(n)) ? parts : [61, 255, 154];
}

export default function HeroField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let dots = [];
    let raf = 0;
    let running = false;
    let accent = readRGB('--accent');
    let accent2 = readRGB('--accent-2');
    let base = readRGB('--muted');
    const mouse = { x: -9999, y: -9999 };
    // When nobody is pointing at the hero (touch devices, or the cursor is
    // elsewhere), a virtual cursor drifts through the field so it stays alive.
    let lastPointer = -Infinity;
    const auto = { x: -9999, y: -9999 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = GAP / 2; y < h; y += GAP) {
        for (let x = GAP / 2; x < w; x += GAP) {
          dots.push({ bx: x, by: y, x, y, vx: 0, vy: 0 });
        }
      }
    };

    const draw = (t = 0) => {
      ctx.clearRect(0, 0, w, h);
      if (!reduce && t - lastPointer > 2500) {
        const tx = w * (0.68 + 0.18 * Math.sin(t * 0.00031));
        const ty = h * (0.45 + 0.22 * Math.sin(t * 0.00047 + 1.3));
        auto.x = auto.x < -1000 ? tx : auto.x + (tx - auto.x) * 0.04;
        auto.y = auto.y < -1000 ? ty : auto.y + (ty - auto.y) * 0.04;
        mouse.x = auto.x;
        mouse.y = auto.y;
      }
      // Resting dots share one fill, so they are drawn in a single batch
      ctx.fillStyle = `rgba(${base[0]},${base[1]},${base[2]},0.22)`;
      const lit = [];

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (!reduce) {
          if (dist < RADIUS) {
            const f = (1 - dist / RADIUS) * 1.5;
            const inv = 1 / (dist || 1);
            d.vx += dx * inv * f;
            d.vy += dy * inv * f;
          }
          const wave = Math.sin(t * 0.0011 + d.bx * 0.011 + d.by * 0.007) * 2.4;
          d.vx += (d.bx - d.x) * 0.055;
          d.vy += (d.by + wave - d.y) * 0.055;
          d.vx *= 0.82;
          d.vy *= 0.82;
          d.x += d.vx;
          d.y += d.vy;
        }

        if (dist < RADIUS) lit.push([d, 1 - dist / RADIUS]);
        else ctx.fillRect(d.x - 0.75, d.y - 0.75, 1.5, 1.5);
      }

      for (let i = 0; i < lit.length; i++) {
        const [d, n] = lit[i];
        const r = Math.round(accent[0] + (accent2[0] - accent[0]) * n);
        const g = Math.round(accent[1] + (accent2[1] - accent[1]) * n);
        const b = Math.round(accent[2] + (accent2[2] - accent[2]) * n);
        ctx.fillStyle = `rgba(${r},${g},${b},${0.25 + n * 0.75})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 0.9 + n * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (t) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || reduce) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      auto.x = mouse.x;
      auto.y = mouse.y;
      lastPointer = performance.now();
    };
    const onLeave = () => {
      lastPointer = -Infinity;
    };

    const themeObserver = new MutationObserver(() => {
      accent = readRGB('--accent');
      accent2 = readRGB('--accent-2');
      base = readRGB('--muted');
      if (reduce) draw();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    visibility.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      draw();
    });
    ro.observe(canvas);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    resize();
    draw();

    return () => {
      stop();
      themeObserver.disconnect();
      visibility.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="field-mask absolute inset-0 h-full w-full" aria-hidden="true" />;
}
