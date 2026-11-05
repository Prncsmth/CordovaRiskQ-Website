import Image from "next/image";
import { ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";
import type { CSSProperties } from "react";
import { FeatureTourEnhancer } from "@/components/feature-tour-enhancer";
import { Eyebrow } from "@/components/ui";
import { GUIDE } from "@/lib/content";
import { TOUR_IDS, splitGuide } from "@/lib/tour";

const { tour } = splitGuide(GUIDE, TOUR_IDS);

/**
 * The key features of the app. Rendered as plain cards (works without
 * JavaScript). With JavaScript the enhancer turns it into a 3D ring of phones
 * that the visitor turns with the left and right buttons.
 */
export function FeatureTour() {
  return (
    <section
      id="tour"
      aria-labelledby="tour-heading"
      className="feature-tour relative scroll-mt-16"
      style={{ "--steps": tour.length } as CSSProperties}
    >
      <FeatureTourEnhancer />
      <div className="tour-stage">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="tour-head max-w-2xl">
            <Eyebrow>Feature tour</Eyebrow>
            <h2 id="tour-heading" className="mt-4 font-headline text-[clamp(1.7rem,3.8vw,2.6rem)] leading-[1.1] font-extrabold tracking-tight text-balance">
              Built for the moment you need help
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              The six screens that matter most in an emergency, and how to use each one.
            </p>
          </div>

          <div className="tour-grid mt-12">
            <ol className="tour-steps">
              {tour.map((panel, i) => (
                <li key={panel.id} className="tour-card glass rounded-3xl p-6" data-step={i}>
                  <p className="font-mono text-[0.7rem] font-semibold tracking-[0.18em] text-signal uppercase">
                    {String(i + 1).padStart(2, "0")} · {panel.label}
                  </p>
                  <h3 className="mt-3 font-display text-2xl leading-tight font-bold tracking-tight text-balance lg:text-[2rem]">
                    {panel.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted lg:text-base">{panel.description}</p>
                  <p className="mt-4 inline-flex items-start gap-1.5 rounded-xl bg-brand-tint px-3 py-2 text-xs leading-snug font-semibold text-ink">
                    <Lightbulb aria-hidden className="mt-px size-3.5 shrink-0 text-sos" />
                    {panel.tip}
                  </p>
                  {/* In card mode each step shows its own screenshot. */}
                  <div className="tour-card-shot mx-auto mt-6 w-[62%] max-w-56 overflow-hidden rounded-[1.6rem] border-[5px] border-frame bg-frame shadow-[0_24px_40px_-18px_rgba(0,0,0,0.6)]">
                    <Image src={panel.shots[0].image} alt={panel.shots[0].alt} sizes="224px" className="block h-auto w-full rounded-[1.25rem]" />
                  </div>
                </li>
              ))}
            </ol>

            {/* Ring mode only: the screens stand in a 3D ring that turns the active one to the front. */}
            <div className="tour-phone-wrap" aria-hidden>
              <div className="tour-glow" />
              <div className="tour-ring">
                {tour.map((panel, i) => (
                  <div
                    key={panel.id}
                    className="tour-ring-phone"
                    data-ring={i}
                    style={{ "--i": i } as CSSProperties}
                  >
                    <Image src={panel.shots[0].image} alt="" sizes="200px" className="tour-shot" />
                  </div>
                ))}
              </div>
            </div>

            {/* Ring controls; only shown once JavaScript has switched the ring on. */}
            <div className="tour-controls">
              <button type="button" data-tour-prev aria-label="Previous feature" className="tour-arrow">
                <ChevronLeft aria-hidden className="size-6" />
              </button>
              {/* "Feature 2 of 6": announced to screen readers only, not shown on screen. */}
              <p data-tour-status aria-live="polite" className="sr-only" />
              <button type="button" data-tour-next aria-label="Next feature" className="tour-arrow">
                <ChevronRight aria-hidden className="size-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
