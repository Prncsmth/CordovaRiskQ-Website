"use client";

import { Music, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { MUSIC_PREF_KEY, getSiteMusic, musicWanted } from "@/lib/site-music";

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const isHalloween = () => document.documentElement.classList.contains("halloween");

/**
 * Header button for the site's soundtrack. Browsers only allow sound after
 * the visitor interacts with the page, so the music starts on the first
 * click, tap or key press (unless the visitor turned it off before). It is
 * off during the Halloween season, which has its own sounds.
 */
export function MusicToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (isHalloween() || !musicWanted(storage())) return;
    let cancelled = false;
    // Try to start right away. Most browsers block sound until the visitor
    // interacts, but some allow it (e.g. sites the visitor has played sound on
    // before, or "allow sound" in site settings); then it plays immediately.
    const music = getSiteMusic();
    if (music) {
      void music.play().then(() => {
        if (!cancelled && music.isRunning) {
          setOn(true);
          remove();
        }
      });
    }
    const start = (e: Event) => {
      // The toggle handles its own clicks.
      if ((e.target as HTMLElement | null)?.closest?.("[data-music-toggle]")) return;
      const music = getSiteMusic();
      if (!music) return;
      void music.play();
      setOn(true);
      remove();
    };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    const remove = () => events.forEach((ev) => window.removeEventListener(ev, start, true));
    events.forEach((ev) => window.addEventListener(ev, start, { capture: true, passive: true }));
    return () => {
      cancelled = true;
      remove();
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => getSiteMusic()?.setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const toggle = () => {
    const music = getSiteMusic();
    if (!music) return;
    if (on) {
      music.stop();
      try {
        storage()?.setItem(MUSIC_PREF_KEY, "off");
      } catch {}
      setOn(false);
    } else {
      void music.play();
      try {
        storage()?.setItem(MUSIC_PREF_KEY, "on");
      } catch {}
      setOn(true);
    }
  };

  return (
    <button
      type="button"
      data-music-toggle=""
      onClick={toggle}
      aria-pressed={on}
      aria-label="Background music"
      title={on ? "Music on" : "Music off"}
      className="music-toggle inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-ink transition hover:border-signal/60 hover:text-signal active:scale-95"
    >
      {on ? (
        <span aria-hidden className="music-bars flex h-4 items-end gap-0.5">
          <span />
          <span />
          <span />
        </span>
      ) : (
        <VolumeX aria-hidden className="size-4.5" />
      )}
      <Music aria-hidden className="sr-only" />
    </button>
  );
}
