'use client';

/**
 * AtelierEffects — ambient interactive layer
 *
 * Renders two things that require the DOM / browser APIs:
 *   1. Scroll progress bar  (2px gold thread below the header)
 *   2. Hero image parallax  (listens for #heroImg mousemove → CSS custom props)
 *
 * All effects respect `prefers-reduced-motion`.
 */

import { useEffect } from 'react';

export function AtelierEffects() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    /* ── Hero image parallax tilt ──────────────────────── */
    const img = document.getElementById('heroImg') as HTMLElement | null;
    if (!img) return;

    const isFine = window.matchMedia('(pointer: fine)').matches;
    if (!isFine) return;

    const onMove = (e: MouseEvent) => {
      const r = img.getBoundingClientRect();
      const x = ((e.clientX - r.left)  / r.width  - 0.5) * 7;
      const y = ((e.clientY - r.top)   / r.height - 0.5) * 5;
      img.style.setProperty('--tx',  `${x}deg`);
      img.style.setProperty('--ty', `${-y}deg`);
    };
    const onLeave = () => {
      img.style.setProperty('--tx', '0deg');
      img.style.setProperty('--ty', '0deg');
    };

    img.addEventListener('mousemove', onMove, { passive: true });
    img.addEventListener('mouseleave', onLeave);

    return () => {
      img.removeEventListener('mousemove', onMove);
      img.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    /* ── Stagger-grid fallback for browsers without
           animation-timeline: view() ───────────────────── */
    if (CSS.supports('animation-timeline', 'view()')) return;

    const cards = Array.from(document.querySelectorAll<HTMLElement>('.stagger-grid > *'));
    if (!cards.length) return;

    const style = document.createElement('style');
    style.textContent = `
      @keyframes _cardRiseFallback {
        from { opacity: 0; transform: translateY(18px) scale(.98); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }
    `;
    document.head.appendChild(style);

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        const i  = cards.indexOf(el);
        el.style.animation = `_cardRiseFallback 520ms cubic-bezier(.2,.6,.2,1) ${i * 80}ms both`;
        io.unobserve(el);
      });
    }, { threshold: 0.1 });

    cards.forEach((c) => { c.style.opacity = '0'; io.observe(c); });

    return () => { io.disconnect(); style.remove(); };
  }, []);

  return (
    <>
      {/* Scroll progress bar — CSS scroll-driven, no JS needed */}
      <div className="scroll-progress" aria-hidden="true" />
    </>
  );
}
