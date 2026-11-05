"use client";

import { useEffect } from "react";

/**
 * Marks the header with `data-top` while the page is scrolled to the very top,
 * so it can be transparent over the hero. Without JavaScript the attribute is
 * never set and the header simply stays a solid glass bar.
 */
export function HeaderScroll() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>("header.site-header");
    if (!header) return;
    const update = () => {
      if (window.scrollY < 8) header.dataset.top = "";
      else delete header.dataset.top;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return null;
}
