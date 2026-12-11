"use client";

import { useEffect, useRef } from "react";

interface HeaderBarProps {
  children: React.ReactNode;
}

/**
 * Enveloppe client du header : écoute le scroll (passif + rAF-throttlé)
 * et pose la classe `is-scrolled` une fois le seuil franchi. Le CSS
 * gère toute la transition — voile, hauteur, filet — aucune re-render
 * React, aucune interception du scroll.
 */
export function HeaderBar({ children }: HeaderBarProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      el.classList.toggle("is-scrolled", window.scrollY > 18);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header ref={ref} className="site-header header-enter fixed inset-x-0 top-0 z-40">
      {children}
    </header>
  );
}
