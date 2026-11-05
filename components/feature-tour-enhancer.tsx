"use client";

import { useEffect } from "react";
import { phoneTilt, tourStep } from "@/lib/tour";

const QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/**
 * Turns the feature tour into its pinned 3D mode on large screens. Without
 * JavaScript, on smaller screens or with reduced motion, nothing happens and
 * the plain cards stay. Switches cleanly when the window is resized.
 */
export function FeatureTourEnhancer() {
  useEffect(() => {
    const section = document.getElementById("tour");
    if (!section || !("IntersectionObserver" in window)) return;
    const mq = window.matchMedia(QUERY);
    const count = Number(getComputedStyle(section).getPropertyValue("--steps")) || 6;
    let frame = 0;
    let near = false;

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const progress = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : 0;
      const tilt = phoneTilt(progress, count);
      section.style.setProperty("--tour-p", progress.toFixed(4));
      section.style.setProperty("--ry", `${tilt.rotateY.toFixed(2)}deg`);
      section.style.setProperty("--rx", `${tilt.rotateX.toFixed(2)}deg`);
      const active = tourStep(progress, count);
      const step = String(active);
      if (section.dataset.step !== step) {
        section.dataset.step = step;
        // Turn the ring so the active screen faces the front.
        section.style.setProperty("--angle", `${(-active * 360) / count}deg`);
      }
    };
    const onScroll = () => {
      if (near && !frame) frame = requestAnimationFrame(update);
    };
    // Only do scroll work while the tour is near the screen.
    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) onScroll();
    }, { rootMargin: "200px 0px" });

    const turnOn = () => {
      section.dataset.tour = "on";
      section.dataset.step = "0";
      observer.observe(section);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      update();
    };
    const turnOff = () => {
      delete section.dataset.tour;
      delete section.dataset.step;
      ["--tour-p", "--ry", "--rx", "--angle"].forEach((v) => section.style.removeProperty(v));
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const apply = () => (mq.matches ? turnOn() : turnOff());

    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      turnOff();
    };
  }, []);

  return null;
}
