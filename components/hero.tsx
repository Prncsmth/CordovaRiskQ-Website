import { Check, Play } from "lucide-react";
import type { CSSProperties } from "react";
import { DownloadButton } from "@/components/download-button";
import { HalloweenHeroScene } from "@/components/halloween/hero-scene";
import { PumpkinButton } from "@/components/halloween/pumpkin-button";
import { HeroMap } from "@/components/hero-map";
import { HeroMapPhone, HeroPhone } from "@/components/hero-phone";
import { RotatingText } from "@/components/rotating-text";
import { buttonStyles } from "@/components/ui";
import { HERO_CHECKS, HERO_ROTATING } from "@/lib/content";
import { release } from "@/lib/release";

const rise = (delay: number) => ({ "--rise-delay": `${delay}ms` }) as CSSProperties;

/** Headline words appear one after another (CSS only; see .hero-word). */
function Words({ text, start }: { text: string; start: number }) {
  // The space sits between the inline-block words, so it is not collapsed.
  return text.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 ? " " : null}
      <span className="hero-word" style={{ "--i": start + i } as CSSProperties}>
        {word}
      </span>
    </span>
  ));
}

export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-heading" className="relative isolate overflow-hidden">
      {/* Signature visual: the real Cordova boundary, behind the content. */}
      <div aria-hidden className="hero-map-wrap pointer-events-none absolute inset-0 -z-10">
        <HeroMap className="absolute top-1/2 left-1/2 h-[118%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 opacity-35 lg:left-[64%] lg:h-[112%] lg:opacity-100" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-night)_0%,rgb(6_18_26/0.55)_42%,transparent_70%)] max-lg:bg-[linear-gradient(180deg,rgb(6_18_26/0.6)_0%,rgb(6_18_26/0.2)_45%,var(--color-night)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-b from-transparent to-night" />
      </div>
      <HalloweenHeroScene />

      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 *:min-w-0 pt-14 pb-20 sm:px-6 sm:pt-20 lg:min-h-[44rem] lg:grid-cols-[1.1fr_1fr] lg:gap-4 lg:pt-16 lg:pb-24">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <h1
            id="hero-heading"
            className="font-wordmark text-[min(2.4rem,7vw)] leading-[1.02] tracking-tight text-ink uppercase sm:text-[min(3.1rem,6.6vw)] lg:text-[min(2.85rem,3.15vw)]"
          >
            {/* nowrap keeps "Geolocation-Based" on one line. */}
            <span className="block whitespace-nowrap">
              <Words text="Geolocation-Based" start={0} />
            </span>
            <span className="hero-accent block text-balance">
              <Words text="Emergency and Assistance Coordination." start={1} />
            </span>
          </h1>

          <p
            className="animate-rise mt-5 h-[1.3em] font-display text-xl font-semibold text-muted sm:text-2xl"
            style={rise(520)}
          >
            <RotatingText phrases={HERO_ROTATING} />
          </p>

          <ul
            className="animate-rise mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 font-mono text-xs text-muted lg:justify-start"
            style={rise(600)}
          >
            {HERO_CHECKS.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5">
                <Check aria-hidden className="size-3.5 text-signal" />
                {item}
              </li>
            ))}
          </ul>

          {/* Never animated in: the Download button is visible from the very first paint. */}
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <DownloadButton describedBy="hero-download-status" className="glow-red sm:min-w-60" />
            <a href="#video" className={buttonStyles.secondary}>
              <Play aria-hidden className="size-4 fill-current" />
              Watch the video
            </a>
          </div>

          <p id="hero-download-status" className="mt-4 font-mono text-xs text-muted">
            {release.available ? (
              <>
                Version {release.version} · Released {release.releaseDateLabel}
                {release.fileSizeLabel ? ` · ${release.fileSizeLabel}` : null}
              </>
            ) : (
              "The official Android APK has not been published yet. Check back on this page for the release."
            )}
          </p>

          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 px-3 py-1.5 font-mono text-[0.68rem] tracking-wider text-muted uppercase backdrop-blur">
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-sos/60 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-sos" />
            </span>
            How an SOS reaches a responder
            <span aria-hidden className="size-2 rounded-full bg-signal" />
          </p>
        </div>

        {/* On desktop the phones sit lower and a little smaller, so the map's SOS area stays in view. */}
        <div className="animate-fade-in relative lg:-mr-16 lg:translate-y-20 lg:scale-[0.84] lg:origin-bottom-right">
          <HeroMapPhone className="absolute top-[16%] left-[3%] z-0 w-[30%] sm:left-[8%] sm:w-[26%] lg:top-[14%] lg:-left-[2%] lg:w-[34%]" />
          <div className="relative z-10">
            <HeroPhone />
          </div>
          <PumpkinButton className="hw-only absolute -bottom-6 left-0 z-20 w-[38%] sm:w-[32%] lg:-bottom-10 lg:-left-[8%] lg:w-[40%]" />
        </div>
      </div>
    </section>
  );
}
