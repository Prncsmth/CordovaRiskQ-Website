import { MapPin, Navigation, Phone, Siren } from "lucide-react";
import Image from "next/image";
import type { CSSProperties } from "react";
import cordovaSeal from "@/public/brand/cordova-seal-hero.webp";
import { DownloadButton } from "@/components/download-button";
import { HalloweenHeroScene } from "@/components/halloween/hero-scene";
import { PumpkinButton } from "@/components/halloween/pumpkin-button";
import { HeroMapPhone, HeroPhone } from "@/components/hero-phone";

const rise = (delay: number) => ({ "--rise-delay": `${delay}ms` }) as CSSProperties;

/** Small overlapping icons in the trust row: SOS, location, live tracking, hotlines. */
const TRUST_ICONS = [Siren, MapPin, Navigation, Phone];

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
      {/* The bridge photo and red overlay come from PageBackground, shared by the whole page. */}
      <HalloweenHeroScene />

      <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 *:min-w-0 pt-10 pb-20 sm:px-6 sm:pt-14 lg:grid-cols-[1.25fr_1fr] lg:gap-6 lg:pt-6 lg:pb-16">
        <div className="@container relative flex flex-col items-center text-center lg:items-start lg:text-left">
          {/* The Cordova seal as a faint watermark behind the text, with a soft red halo. */}
          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 -z-10 aspect-square w-[min(100%,30rem)] -translate-x-1/2 -translate-y-1/2"
          >
            <div className="absolute -inset-[12%] rounded-full bg-[radial-gradient(circle,rgb(200_16_46/0.35)_0%,transparent_65%)] blur-2xl" />
            <div className="absolute -inset-[5%] rounded-full border border-white/10" />
            <Image
              src={cordovaSeal}
              alt=""
              fill
              sizes="(min-width: 1024px) 30rem, 100vw"
              className="rounded-full opacity-[0.16]"
            />
          </div>
          {/*
            Bold sentence-case headline with the key phrase in a white pill.
            Two lines from sm up; the size follows the column width (cqi), so
            each line fits on one row. Small phones wrap naturally instead.
          */}
          <h1
            id="hero-heading"
            className="w-full font-sans text-[clamp(2.6rem,11.5vw,3.6rem)] leading-[1.08] font-extrabold tracking-[-0.035em] text-balance text-white drop-shadow-[0_3px_14px_rgb(0_0_0/0.4)] sm:text-[length:7.8cqi]"
          >
            <span className="block sm:whitespace-nowrap">
              <Words text="Help is" start={0} />{" "}
              <span
                className="hero-word rounded-full bg-paper px-[0.4em] pb-[0.08em] whitespace-nowrap text-[#c8102e] shadow-[0_8px_24px_-8px_rgb(0_0_0/0.5)]"
                style={{ "--i": 2 } as CSSProperties}
              >
                one tap away
              </span>
            </span>
            <span className="block sm:whitespace-nowrap">
              <Words text="anywhere in Cordova." start={3} />
            </span>
          </h1>

          {/* Short, benefit-led description: what the app does for a resident. */}
          <p
            className="animate-rise mt-6 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl"
            style={rise(520)}
          >
            Send an SOS in one tap, report emergencies with your exact location, and find the nearest
            evacuation center fast. CORDOVA RISKQ connects you to Cordova&apos;s responders in real time.
          </p>

          {/* Never animated in: the Download button is visible from the very first paint. */}
          <div className="mt-8 flex w-full justify-center sm:w-auto lg:justify-start">
            <DownloadButton className="glow-red min-h-14! w-full px-7! text-lg! sm:w-auto sm:min-w-72" />
          </div>

          {/* Trust row: overlapping service icons beside a true fact about coverage. */}
          <div
            className="animate-rise mt-7 flex items-center gap-3"
            style={rise(680)}
          >
            <ul aria-hidden className="flex -space-x-2.5">
              {TRUST_ICONS.map((Icon, i) => (
                <li
                  key={i}
                  className="flex size-9 items-center justify-center rounded-full bg-brand text-white ring-2 ring-[#2a0a10]"
                >
                  <Icon className="size-4" />
                </li>
              ))}
            </ul>
            <p className="text-left text-sm leading-snug text-white/85 sm:text-base">
              <span className="font-extrabold text-white">All 13 barangays</span> of Cordova, Cebu,
              <br className="hidden sm:block" /> covered by BDRRMO and MDRRMO responders.
            </p>
          </div>

          <p className="animate-rise mt-4 text-xs text-white/60" style={rise(760)}>
            Free on Android · Made for the people of Cordova
          </p>
        </div>

        {/* The phones are the hero's highlight: a little larger on desktop. */}
        <div className="animate-fade-in relative lg:-mr-20 lg:scale-[1.08] lg:origin-center">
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
