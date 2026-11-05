"use client";

import { useEffect } from "react";

/**
 * Turns the feature tour into a 3D ring of phones turned with the left and
 * right buttons (or arrow keys, a swipe, or a click on a side phone). Without
 * JavaScript nothing happens and the plain cards stay.
 */
export function FeatureTourEnhancer() {
  useEffect(() => {
    const section = document.getElementById("tour");
    if (!section) return;
    const count = Number(getComputedStyle(section).getPropertyValue("--steps")) || 6;
    const cards = [...section.querySelectorAll<HTMLElement>(".tour-card")];
    const ring = section.querySelector<HTMLElement>(".tour-ring");
    const prev = section.querySelector<HTMLButtonElement>("[data-tour-prev]");
    const next = section.querySelector<HTMLButtonElement>("[data-tour-next]");
    const status = section.querySelector<HTMLElement>("[data-tour-status]");
    // The ring keeps turning the same way instead of spinning back at the ends.
    let turns = 0;

    const show = (index: number) => {
      const active = ((index % count) + count) % count;
      section.dataset.step = String(active);
      section.style.setProperty("--angle", `${(-turns * 360) / count}deg`);
      cards.forEach((card, i) => {
        const on = i === active;
        card.toggleAttribute("inert", !on);
        card.setAttribute("aria-hidden", on ? "false" : "true");
      });
      if (status) status.textContent = `Feature ${active + 1} of ${count}`;
    };
    const go = (delta: number) => {
      turns += delta;
      show(turns);
    };

    const onPrev = () => go(-1);
    const onNext = () => go(1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
    };
    // Click a side phone to bring it to the front by the shortest way round.
    const onRingClick = (e: MouseEvent) => {
      const phone = (e.target as HTMLElement).closest<HTMLElement>("[data-ring]");
      if (!phone) return;
      const target = Number(phone.dataset.ring);
      const current = ((turns % count) + count) % count;
      let delta = target - current;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      if (delta) go(delta);
    };
    let startX: number | null = null;
    const onDown = (e: PointerEvent) => (startX = e.clientX);
    const onUp = (e: PointerEvent) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    };

    section.dataset.tour = "on";
    show(0);
    prev?.addEventListener("click", onPrev);
    next?.addEventListener("click", onNext);
    section.addEventListener("keydown", onKey);
    ring?.addEventListener("click", onRingClick);
    ring?.addEventListener("pointerdown", onDown);
    ring?.addEventListener("pointerup", onUp);

    return () => {
      delete section.dataset.tour;
      delete section.dataset.step;
      section.style.removeProperty("--angle");
      cards.forEach((card) => {
        card.removeAttribute("inert");
        card.removeAttribute("aria-hidden");
      });
      prev?.removeEventListener("click", onPrev);
      next?.removeEventListener("click", onNext);
      section.removeEventListener("keydown", onKey);
      ring?.removeEventListener("click", onRingClick);
      ring?.removeEventListener("pointerdown", onDown);
      ring?.removeEventListener("pointerup", onUp);
    };
  }, []);

  return null;
}
