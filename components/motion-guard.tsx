"use client";

import { useEffect } from "react";

/**
 * Keeps motion cheap and polite:
 * - looping animations (elements marked data-loop) pause while off screen or
 *   while the tab is hidden;
 * - on desktop, a soft light follows the cursor across glass panels.
 */
export function MotionGuard() {
  useEffect(() => {
    const loops = [...document.querySelectorAll<HTMLElement | SVGElement>("[data-loop]")];
    const visible = new Map<Element, boolean>();
    const apply = () =>
      loops.forEach((el) => {
        const on = visible.get(el) !== false && !document.hidden;
        if (on) delete (el as HTMLElement).dataset.paused;
        else (el as HTMLElement).dataset.paused = "";
      });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => visible.set(e.target, e.isIntersecting));
      apply();
    });
    loops.forEach((el) => observer.observe(el));
    document.addEventListener("visibilitychange", apply);

    // Cursor light, only for a real mouse.
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let last: PointerEvent | null = null;
    const paint = () => {
      frame = 0;
      if (!last) return;
      const panel = (last.target as HTMLElement | null)?.closest?.<HTMLElement>(".glass");
      if (!panel) return;
      const r = panel.getBoundingClientRect();
      panel.style.setProperty("--mx", `${last.clientX - r.left}px`);
      panel.style.setProperty("--my", `${last.clientY - r.top}px`);
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    if (fine.matches) document.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", apply);
      document.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
