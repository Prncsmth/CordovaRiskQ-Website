# CORDOVA RISKQ site redesign: "live map control room"

Date: 2026-11-06 · Status: approved by the owner 2026-11-06

## Intent

Halloween is over and the site is back to its normal light design. The owner
finds that design boring and wants it redone to look professional and
creative, with great animations. They want it to feel like a real designer
made it, not a template.

From three mockup directions, the owner accepted the recommended mix:

- **C, "live map control room"** as the overall look.
- **The 3D scrolling phone from A ("cinematic")** for the feature tour.

The reasons, which should guide any choice this document leaves open:

- The app is about location (SOS, responders on the move, a Cordova-only
  geofence), so the design should show that.
- It must feel trustworthy and serious, because this is an emergency app.
- It should look clearly different from the dark red Halloween skin.

## Goals

- A distinctive, premium look built around a dark Cordova map, with signal
  and pulse visuals.
- Rich, smooth motion:
  - an animated hero
  - a scroll-driven 3D phone tour of the features
  - staggered section reveals
  - count-up numbers
  - glass panels with light that follows the cursor on desktop
- Every existing section and all the content stay: app guide, showcase,
  coverage map, responders, stats, how it works, video, download,
  install guide, about, reviews and FAQ.
- The Download button stays the most visible action on every screen.
- Smooth on mid-range Android phones, where most visitors are.

## Non-goals

- No copy rewrite beyond small headline tweaks, which are the builder's
  call (see below).
- No changes to `lib/release.ts`, the APK or the download logic.
- No backend, analytics or tracking.

## Anti-goals (failure even if it "works")

- **Anything that pretends to be live data.** No "LIVE" badges, no fake
  incident counts, and no invented SOS numbers presented as real. Map
  animations are clearly a demonstration of how the app works; any label
  should read like "How an SOS reaches a responder". This matters because
  people may rely on the site in an emergency.
- Janky scrolling, or a slow first load on phones.
- Text that is hard to read on the dark background.
- Animation that hides or delays the Download button or the
  emergency-hotline note.
- Looking like the Halloween skin (black plus blood red as the main mood).

## Look

- **Background:** deep navy-black, `#06121a` with `#0a1a24` panels. Never
  pure black.
- **Signal colours:**
  - teal `#3fe0c5` for responders and "safe / inside Cordova"
  - brand red `#c8102e` for buttons and the logo
  - `#ff4d5e` for SOS pulses and small red text on dark
- **Text:** `#e8f6f7`, with muted `#9fb6bd`. Everything meets WCAG AA
  contrast.
- **Fonts:** keep the current ones (Sora for display, Inter for body,
  Archivo Black for the wordmark). Bigger, tighter display sizes.
- **Surfaces:** glass panels (translucent navy, a thin light border,
  backdrop blur) and a faint map-grid texture behind sections.
- **Phone screenshots and the video stay as they are.** They are real app
  screens.

## Owner's final conditions (added at approval)

1. **Download is always reachable.**
   - Desktop: always visible in the navigation.
   - Mobile: reachable without scrolling back to the top. The header is
     sticky and its Download button never hides.
   - The APK download logic stays untouched.
2. **The map is geographically accurate.** The hero map, and every map
   animation, uses the real municipal boundary from
   `lib/cordova-boundary.ts`, projected faithfully. No hand-drawn or
   decorative approximation of Cordova.
3. **The 3D phone stays light.** Existing screenshots, CSS transforms and
   opacity transitions only. No WebGL, no canvas, no continuously
   rendering 3D scene.
4. **The emergency information is protected.** The hotline note stays
   readable and in the open. It is never hidden behind animations,
   overlays or a collapsible section.
5. **Every animation has a fallback.** If scroll-driven animations aren't
   supported, or JavaScript is off, the phone tour becomes a normal
   card-based feature presentation, with no blank spaces or broken layout.
6. **Keep it bold.** Don't simplify the creative direction into an
   ordinary dark landing page. The animated Cordova map is the signature
   visual.

**Final page order (owner's):**

1. Hero
2. Signal strip
3. 3D feature tour
4. App guide (remaining screens)
5. Coverage map
6. Responders
7. Statistics
8. How it works
9. See it in action (showcase videos)
10. Download
11. Install guide
12. About
13. Reviews
14. FAQ
15. Footer

*My call:* the "whole system" video stays with How it works, where it is
today.

## Sections

1. **Header:** transparent over the hero, turning into a glass bar on
   scroll. Keep the pill nav and the always-visible Download button.
2. **Hero:**
   - **Background:** the real Cordova outline drawn from
     `lib/cordova-boundary.ts`, as SVG, glowing teal. It draws itself on
     load (a stroke animation).
   - **Map details:** faint barangay dots, a slow radar sweep, an SOS pin
     pulsing red rings, and a responder dot travelling along a path to it.
   - **Foreground:** the headline (word-by-word reveal), the rotating text,
     the checks, Download APK and Watch the video. The existing phone
     mock-ups float on the right with a slight tilt.
   - **Note:** the location chip above the title was removed earlier at the
     owner's request; keep it removed.
3. **Ticker:** a thin "signal strip" marquee (dark, teal dots).
4. **Feature tour (replaces the app guide's look):** one pinned,
   scroll-driven scene, built from the `GUIDE` content in `lib/content.ts`.
   - *My call:* the 3D tour shows a curated set of **5–6 key panels**
     (sign in, SOS, no connection, report, coverage, plus one more the
     builder picks). That keeps the pinned stretch short, about one screen
     of scrolling per step.
   - A phone in the centre turns in 3D as you scroll and swaps to each
     panel's screenshot, with that panel's title and text sliding in
     beside it. The phone shows **still screenshots only**, never video.
   - The rest of the `GUIDE` panels stay reachable in a restyled
     card/rail just after the tour, so no content is lost.
   - On phones and with reduced motion, the whole guide falls back to the
     card/rail layout, restyled.
   - *My call:* the **Showcase video clips stay as their own section**
     ("See it in action"), restyled as a glass frame with the
     existing tabs. They are not part of the 3D tour.
5. **Coverage map:** the existing Leaflet map and "Check my location",
   inside a glass frame. The boundary is styled teal to match.
6. **Responders:** the existing clips in glass cards. A dotted connector
   line animates between "SOS → accept → navigate → resolve".
7. **Stats (glance band):** large count-up numbers with a subtle glow.
   Real facts only, as now (13 barangays, etc.).
8. **How it works:** the four steps on a horizontal timeline whose line
   fills as you scroll.
9. **Video:** the poster in a glass frame with a soft teal/red light
   behind it.
10. **Download:** the most polished panel on the page.
    - Glass card, a glowing Download button, the QR code and release facts.
    - The hotline warning stays clearly visible.
11. **Install guide, about, reviews, FAQ, footer:** same content, restyled
    as glass panels with staggered reveals. FAQ open/close animates
    smoothly (already partly does).

## Hard rule: Download and hotline always reachable (owner's emphasis)

The Download APK button and the emergency-hotline information must be
immediately accessible even if animations fail or JavaScript is disabled.
In practice:

- **In the page from the start:** both are in the server-rendered HTML,
  visible and usable with JavaScript off. No client component is needed to
  show them, and the download link is a plain `<a href>`.
- **Never start hidden:** they never sit inside a hide-until-revealed
  wrapper.
  - Don't wrap them in `Reveal`, and don't give them an `opacity: 0`
    start, so they are visible even if an animation or observer never
    fires.
  - Decorative motion around them (glow, sheen) may run, but their own
    resting state is fully visible.
- **Header button:** the header Download button stays visible at every
  width and scroll position, and nothing ever covers it (the hero art, the
  pinned tour, overlays).
- **Hotline note:** the hotline note in the Download section stays in the
  normal page flow, readable, and never covered by decoration.
- **Reveal effects in general:** keep the current safe pattern, where
  content is visible by default and only hidden once JavaScript has armed
  the reveal. The pinned 3D tour must also show its content without
  JavaScript, through the plain card layout.
- **Fix found while checking this:** today `<html>` ships with the
  `halloween` class and a script removes it out of season. That means
  visitors with JavaScript off would see Halloween decorations all year.
  - Flip it: ship without the class, and let the inline script add it
    during the season. It runs before first paint, so there's still no
    flash.
  - Update `HALLOWEEN_THEME_SCRIPT` and its tests to match.
- **Check:**
  - Load the built page with JavaScript disabled and confirm the Download
    button (header, hero and Download section) and the hotline note are
    visible and the link works.
  - Do the same with `prefers-reduced-motion: reduce`.

## Motion rules

- **Easing and timing:** one shared curve (the current `--ease-out-soft`).
  Reveals 400–700 ms, staggered 60–90 ms.
- **What may animate:** only transform and opacity (plus SVG stroke for
  the map draw-on), for smoothness.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, everything is
  static and the feature tour becomes the plain layout. Nothing important
  depends on animation.
- **Cursor light:** the following-light effect on glass cards is desktop
  only (`hover: hover` and a fine pointer).
- **Off-screen:** animations that loop (radar, pulses, marquee) pause when
  off screen or when the tab is hidden.

## Constraints

- **Stack:** Next.js 16.4.3 App Router, React 19, Tailwind v4, TypeScript.
  Read `node_modules/next/dist/docs/` before writing Next code (see
  AGENTS.md).
- **Libraries:** no new animation library. Use CSS (including scroll-driven
  animations where supported) plus small client components with
  IntersectionObserver or scroll fallbacks. The existing `Reveal`,
  `CountUp` and `ScrollRail` components may be reused or reworked.
- **Halloween code:** keep it working for next year. It lives in
  `app/halloween*.css` and `components/halloween/`, is scoped to
  `html.halloween`, and is currently off because the season ended
  2026-11-02.
  - *My call:* the bar is that it **turns on without errors and stays
    readable**. Keep the old token names (`--color-ink`, `--color-surface`,
    `--color-white`, …) as aliases so the Halloween overrides still apply.
  - It does not need to look exactly as it did. A Halloween re-tune next
    October is out of scope.
  - **Check:** temporarily force the season on (for example, a test date)
    and confirm the page renders and stays readable.
- **Checks:** `npm run typecheck`, `npm run lint`, `npm test` and
  `npm run build` must all pass. The home page stays static (○).
- **Performance:** no large new images. The hero map is SVG built from the
  boundary data. Aim to keep the first load as light as it is now.

## Left to the builder

- Exact layouts and spacing.
- Component structure.
- Animation details within the rules above.
- How the 3D phone is built (CSS 3D transforms over the existing
  screenshots).
- Small headline wording tweaks that keep the same meaning.
- Whether the hero phones are the existing `HeroPhone` components, restyled.

## Open items for the owner

- None at this point.
