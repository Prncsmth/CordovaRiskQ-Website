import Image from "next/image";
import heroBridge from "@/public/brand/hero-bridge.webp";

/**
 * The whole page's backdrop: the bridge photo under the dark red emergency
 * overlay. It is fixed to the viewport (a fixed element rather than
 * background-attachment, which iOS Safari ignores), so every section
 * scrolls over the same scene the hero shows.
 */
export function PageBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-20">
      <Image
        src={heroBridge}
        alt=""
        fill
        preload
        sizes="100vw"
        placeholder="blur"
        className="object-cover object-[60%_center] saturate-[0.85]"
      />
      {/* Brand red multiplied into the photo, then an even near-black red. */}
      <div className="absolute inset-0 bg-brand/80 mix-blend-multiply" />
      <div className="absolute inset-0 bg-[rgb(28_4_8/0.5)]" />
    </div>
  );
}
