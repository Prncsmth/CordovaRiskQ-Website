# Control-Room Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the CORDOVA RISKQ site as a dark navy "live map control room".

**Signature visuals:**
- the real Cordova boundary drawing itself in the hero, with an SOS and a responder demo
- a scroll-driven 3D phone tour

**Everything else:** every section restyled with glass panels and
purposeful motion. The Download button and the hotline note stay usable
with JavaScript off.

**Architecture:**

- **Design tokens:** live in `app/globals.css` `@theme`. The old token
  names are kept but get dark-theme values, so the Halloween overrides
  still apply.
- **Map geometry:** pure, tested helpers in `lib/cordova-map.ts` project
  the real boundary (`lib/cordova-boundary.ts`) and the barangay points
  (`lib/geofence.ts`) into SVG coordinates. The hero map is a server
  component that renders that SVG; its motion is CSS only.
- **Feature tour:** server-rendered as plain cards. A small client
  enhancer switches it into the pinned 3D mode only when JS runs, the
  screen is ≥ 1024px wide and motion is allowed.

**Tech Stack:** Next.js 16.4.3 App Router (Cache Components), React 19,
Tailwind CSS v4, TypeScript, Vitest (node), lucide-react. No new
dependencies.

**Spec:** `docs/superpowers/specs/2026-11-06-control-room-redesign-design.md`

## Global Constraints

**Palette and fonts**
- Background `#06121a`, panels `#0a1a24`, teal `#3fe0c5`, brand red
  `#c8102e`, SOS and small red text `#ff4d5e`, text `#e8f6f7`, muted
  `#9fb6bd`. Never pure black. WCAG AA contrast.
- Fonts unchanged: Sora (display), Inter (body), Archivo Black (wordmark).

**Motion**
- Animate only `transform` and `opacity` (plus SVG stroke for the
  draw-on).
- One easing curve, `--ease-out-soft`. Reveals 400–700 ms, staggered
  60–90 ms.
- No new animation library, WebGL or canvas. The 3D phone uses CSS
  transforms over the existing screenshots only.

**Download and hotline (hard rule)**
- Download APK and the hotline note are server-rendered and visible with
  JS off. The download is a plain `<a href>`.
- Never place them inside `Reveal` or any `opacity: 0` / keyframe-from-0
  start state.
- The header Download button is visible at every width and scroll
  position, and nothing covers it.

**Content**
- No fake live data: no "LIVE" badges and no invented incident counts.
  The map demo is labelled as a demonstration ("How an SOS reaches a
  responder").
- Real facts only in stats.
- The map uses the real boundary from `lib/cordova-boundary.ts`, with a
  faithful projection (longitude scaled by cos(latitude)).
- No changes to `lib/release.ts` or the download logic.

**Page order**
- Hero → Signal strip → 3D feature tour → App guide (remaining panels) →
  Coverage → Responders → Stats → How it works (+ system video) → See it
  in action → Download → Install guide → About → Reviews → FAQ → Footer.

**Quality gates**
- `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` must
  pass. `/` stays static (○).
- Read `node_modules/next/dist/docs/` before writing Next code
  (AGENTS.md).
- Halloween: it must turn on without errors and stay readable. Keep the
  old token names as aliases.

**Working setup**
- Work on a new branch `feat/control-room-redesign` from `main`, in this
  checkout (the dev server can run on port 3100).

## Review Focus

1. **JavaScript disabled:** the Download buttons (header, hero, Download
   section) and the hotline note are visible, and the link works. The
   feature tour shows as cards, with no blank pinned area. (Task 8 no-JS
   browser check.)
2. **360px phone:** no sideways scroll, the header Download button is
   visible, and the hero map doesn't cover the headline or buttons.
   (Task 8.)
3. **`prefers-reduced-motion: reduce`:** the tour stays cards and the
   radar, pulses and responder are still. (Task 7 CSS, Task 8 check.)
4. **Halloween season forced on:** the page renders and text stays
   readable on the new base. (Task 8.)
5. **Window resized across 1024px while on the tour:** it switches cleanly
   between pinned and cards, with no stuck sticky state. (Task 5 enhancer
   listens to its media query; Task 8 check.)

---

### Task 1: Halloween class becomes opt-in

**Files:**
- Modify: `lib/halloween.ts` (`HALLOWEEN_THEME_SCRIPT`), `app/layout.tsx`
  (remove the static `halloween` from the `<html>` className), and the
  comment in `app/layout.tsx`.
- Test: `lib/halloween.test.ts`

**Interfaces:**
- Produces: the same `HALLOWEEN_THEME_SCRIPT: string`, now adding the
  class in season and removing it otherwise, starting from an `<html>`
  without it.

- [ ] **Step 1: Write a failing test.** In the `HALLOWEEN_THEME_SCRIPT`
  describe block, change `run()` to start from an **empty** class set,
  and add:
  ```ts
  it("adds the class in season when the page ships without it", () => expect(run("2026-10-24T12:00:00+08:00")).toBe(true));
  ```
  Then add a layout guard test in a new file
  `lib/layout-html-class.test.ts`. It reads `app/layout.tsx` as text and
  asserts the className template doesn't contain `halloween `:
  `expect(src).not.toMatch(/className=\{`halloween /)`.
- [ ] **Step 2:** Run `npx vitest run lib/` → the layout guard fails.
- [ ] **Step 3:** Remove `halloween ` from the `<html>` className in
  `app/layout.tsx` and update the comment ("the inline script adds it
  during the season"). The script already adds the class in season; keep
  its `remove` branch.
- [ ] **Step 4:** Run `npm test` → all pass.
- [ ] **Step 5:** Commit
  `fix(halloween): ship without the class; script adds it in season`.

---

### Task 2: Map geometry helpers

**Files:**
- Create: `lib/cordova-map.ts`
- Test: `lib/cordova-map.test.ts`

**Interfaces:**
- Consumes: `CORDOVA_BOUNDARY` (`lib/cordova-boundary.ts`, `[lon, lat]`
  pairs) and `CORDOVA_BARANGAYS` (`lib/geofence.ts`, `{name, latitude,
  longitude}`).
- Produces:
  - `type Projector = (lon: number, lat: number) => [number, number]`
  - `makeProjector(width: number, height: number, padding: number): Projector`
    - equirectangular with x scaled by `cos(midLatitude)`
    - one uniform scale, so the shape isn't distorted
    - the result is centred in the box
  - `boundaryPath(project: Projector): string` gives an SVG path,
    `M…L…Z`, with coordinates to 1 decimal.
  - `barangayPoints(project: Projector): { name: string; x: number; y: number }[]`
  - `responderRoute(project: Projector, from: string, to: string): string`
    gives a gentle cubic path `M x1 y1 C … x2 y2` between two barangays,
    by name.
  - `HERO_MAP = { width: 1200, height: 900, padding: 60 }`

- [ ] **Step 1: Write failing tests:**
  ```ts
  const p = makeProjector(1200, 900, 60);
  const pts = CORDOVA_BOUNDARY.map(([lo, la]) => p(lo, la));
  it("fits inside the padded box", () => pts.forEach(([x, y]) => { expect(x).toBeGreaterThanOrEqual(59.9); expect(x).toBeLessThanOrEqual(1140.1); expect(y).toBeGreaterThanOrEqual(59.9); expect(y).toBeLessThanOrEqual(840.1); }));
  it("touches the padding on at least one axis (uniform scale)", () => { const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]); const spanX = Math.max(...xs) - Math.min(...xs), spanY = Math.max(...ys) - Math.min(...ys); expect(Math.max(spanX / 1080, spanY / 780)).toBeCloseTo(1, 2); });
  it("keeps the real aspect ratio (cos-latitude corrected)", () => { /* compute lon/lat spans from CORDOVA_BOUNDARY; expect spanX/spanY ≈ (lonSpan*cos(midLat))/latSpan within 1% */ });
  it("north is up", () => { const north = CORDOVA_BOUNDARY.reduce((a, b) => (b[1] > a[1] ? b : a)); const south = CORDOVA_BOUNDARY.reduce((a, b) => (b[1] < a[1] ? b : a)); expect(p(...north)[1]).toBeLessThan(p(...south)[1]); });
  it("boundaryPath is closed and uses every point", () => { const d = boundaryPath(p); expect(d.startsWith("M")).toBe(true); expect(d.endsWith("Z")).toBe(true); expect(d.split(/[ML]/).filter(Boolean).length).toBe(CORDOVA_BOUNDARY.length); });
  it("barangay points all lie inside the box", () => expect(barangayPoints(p).length).toBe(CORDOVA_BARANGAYS.length));
  it("responderRoute starts and ends at the named barangays", () => { /* parse first/last coordinate pairs; compare to barangayPoints for "Bangbang" → "Buagsong" within 0.1 */ });
  it("responderRoute throws for an unknown barangay", () => expect(() => responderRoute(p, "Nowhere", "Bangbang")).toThrow());
  ```
- [ ] **Step 2:** Run `npx vitest run lib/cordova-map.test.ts` → FAIL
  (module missing).
- [ ] **Step 3:** Implement `lib/cordova-map.ts` with the signatures above.
- [ ] **Step 4:** Run `npm test` → all pass.
- [ ] **Step 5:** Commit `feat(map): projection helpers for the real Cordova boundary`.

---

### Task 3: Dark design system and global restyle

**Files:**
- Modify: `app/globals.css` (`@theme` tokens, body, new utilities),
  `components/ui.tsx` (`buttonStyles`, `Eyebrow`, `Section`), and every
  component that uses light literals:
  - `bg-white*`
  - the light gradients containing `#fff`, `#fff7f5` or `#fdecea`
  - `bg-ink` frames

  Find them with
  `grep -rn "bg-white\|#fdecea\|#fff7f5\|#ffffff" components`.

**Interfaces:**
- **Token values** (names unchanged, so Halloween still applies):

  | Token | Value |
  |---|---|
  | `--color-ink` | `#e8f6f7` (text) |
  | `--color-muted` | `#9fb6bd` |
  | `--color-faint` | `#6f8a92` |
  | `--color-line` | `rgb(255 255 255 / 0.10)` |
  | `--color-line-muted` | `rgb(255 255 255 / 0.06)` |
  | `--color-surface` | `#0a1a24` |
  | `--color-brand` | `#c8102e` (unchanged) |
  | `--color-brand-tint` | `rgb(200 16 46 / 0.16)` |
  | `--color-brand-light` | `rgb(200 16 46 / 0.28)` |
  | `--color-tide` | `#3fe0c5` |
  | `--color-tide-tint` | `rgb(63 224 197 / 0.12)` |
  | `--color-success`, `--color-success-bg` | dark-legible versions |
  | `--color-warning`, `--color-warning-bg` | dark-legible versions |

- **New tokens:** `--color-night: #06121a`, `--color-panel: #0a1a24`,
  `--color-frame: #05090c`, `--color-sos: #ff4d5e`, `--color-signal: #3fe0c5`.
- **New utility classes** in `globals.css`:
  - `.glass`: a panel with background `rgb(10 26 36 / 0.62)`, a 1px
    `--color-line` border, `backdrop-filter: blur(14px)` and
    `border-radius` inherited from Tailwind classes.
  - `.map-grid`: a faint 40px grid plus a radial vignette, used as a
    section background.
  - `.glow-red`: the button glow.
  - `.text-sos`, `.text-signal`
- **Swaps:**
  - Replace `bg-white`, `bg-white/NN` with `bg-panel` or `glass`
    (builder's choice per element).
  - Replace phone/video frames `bg-ink`/`border-ink` with
    `bg-frame`/`border-frame`.
  - Replace the light gradients with navy ones.
  - Keep `text-white` on red buttons.
- **Theme colour:** `viewport.themeColor: "#06121a"` and
  `colorScheme: "dark"` in `app/layout.tsx`.

- [ ] **Step 1:** Write a guard test in `lib/no-light-literals.test.ts`.
  - It reads every `components/**/*.tsx` file, excluding
    `components/halloween/`.
  - It asserts that no `className` contains `bg-white`, `#fdecea` or
    `#fff7f5`.
  - It reports the offending file.
- [ ] **Step 2:** Run it → FAIL, listing the current files.
- [ ] **Step 3:** Apply the tokens, utilities and swaps above. The body
  background becomes `--color-night` with `.map-grid` across the page.
- [ ] **Step 4:** `npm test` passes, and so do `npm run typecheck` and
  `npm run lint`.
- [ ] **Step 5:** Start the dev server and screenshot the full page at
  1280 and 390. Every section should be readable on navy, with no white
  boxes left.
- [ ] **Step 6:** Commit `feat(design): dark navy control-room design system`.

---

### Task 4: Hero map, header and hero

**Files:**
- Create: `components/hero-map.tsx` (server component),
  `components/header-scroll.tsx` (a tiny client component that sets
  `data-scrolled` on `<header>`)
- Modify: `components/hero.tsx`, `components/site-header.tsx`,
  `components/hero-phone.tsx` (restyle only), `app/globals.css`
  (keyframes)

**Interfaces:**
- Consumes: `makeProjector`, `boundaryPath`, `barangayPoints`,
  `responderRoute` and `HERO_MAP` (Task 2), plus `.glass` and the tokens
  (Task 3).
- Produces: `HeroMap(): JSX.Element`, an `aria-hidden` SVG with
  `viewBox="0 0 1200 900"` and these parts:
  - `<path class="map-outline">`: the boundary, teal stroke 2,
    draw-on keyframe `stroke-dashoffset` from the path length (use
    `pathLength="1"` and dash 1) over 2.2 s on load. It stays fully drawn
    after.
  - `.map-fill`: the same path with a teal 6% fill.
  - `.map-dot`: a 3px circle at each barangay, fading in with stagger.
  - `.map-radar`: a conic-gradient sweep, rotating 8 s linear infinite,
    clipped to the boundary.
  - SOS pin at `"Poblacion"` if present in `CORDOVA_BARANGAYS`, else the
    first barangay. Red `#ff4d5e`, with three `.sos-ring` circles scaling
    0→9 and fading on a 2.4 s loop, staggered 0.8 s.
  - Responder: a teal dot travelling `responderRoute(…, <a barangay ≥ 1 km
    away>, <SOS barangay>)` with CSS `offset-path` over 3.2 s, plus the
    same path dashed at 35% opacity.
  - A small caption `<p>` outside the SVG reading exactly
    **"How an SOS reaches a responder"**, styled as a legend chip.
- **Hero layout:**
  - **Background:** `HeroMap`, filling the right ~60% on desktop and
    behind the content on mobile at 35% opacity.
  - **Left side:** the headline with a word-by-word CSS reveal (each word
    a `span` with `--i` stagger, a transform/opacity keyframe), the
    rotating text, the checks, then **Download APK + Watch the video with
    no entrance animation**, and the version line (no entrance animation
    either).
  - **Phones:** `HeroPhone`/`HeroMapPhone` float over the map's lower
    right (desktop).
- **Header:**
  - Transparent at the top; with `data-scrolled` it becomes `.glass`.
  - The Download link and its classes stay as they are (still a plain
    `<a href="#download">`), always visible.
  - `HeaderScroll` only toggles the attribute (passive scroll listener).

- [ ] **Step 1:** Run `npm test` (the Task 2 tests cover the geometry).
  Then add a markup guard in `lib/hero-download.test.ts`.
  - It reads `components/hero.tsx` as text.
  - It asserts that the element containing `<DownloadButton` doesn't have
    `animate-rise` or `Reveal` in the same JSX parent. Use the simple
    check: the line holding `DownloadButton` and the 3 lines above it
    contain no `animate-rise`.
- [ ] **Step 2:** Run it → FAIL (currently `animate-rise` wraps it).
- [ ] **Step 3:** Build `HeroMap`, `HeaderScroll` and the hero and header
  changes above.
- [ ] **Step 4:** `npm test`, typecheck and lint pass. Then take
  screenshots at 1280 and 360.
  - The outline is drawn, the pulse and responder animate, and the
    caption is visible.
  - The headline and buttons are never covered.
  - At 360 there's no sideways scroll.
- [ ] **Step 5:** Commit `feat(hero): live Cordova map hero and glass header`.

---

### Task 5: Scroll-driven 3D feature tour

**Files:**
- Create: `lib/tour.ts`, `components/feature-tour.tsx` (server markup),
  `components/feature-tour-enhancer.tsx` (client)
- Modify: `components/app-guide.tsx` (render only the panels not in the
  tour, title "More of the app"), `app/globals.css` (tour styles)
- Test: `lib/tour.test.ts`

**Interfaces:**
- Consumes: `GUIDE`, `GuidePanel` (`lib/content.ts`).
- Produces:
  - `TOUR_IDS = ["sign-in", "sos", "no-signal", "report", "geofence", "track"] as const`
  - `splitGuide(guide: readonly GuidePanel[], ids: readonly string[]): { tour: GuidePanel[]; rest: GuidePanel[] }`
    - `tour` is in the `ids` order.
    - It throws if an id is missing from `guide`.
  - `tourStep(progress: number, count: number): number`
    - The index is clamped to `0..count-1`.
    - `progress` is 0..1 across the pinned section.
  - `phoneTilt(progress: number, count: number): { rotateY: number; rotateX: number }`
    - Within each step, `rotateY` eases from −18° to +18° and `rotateX`
      from 6° to −2°.
    - The values are smooth across step boundaries, with no jump larger
      than 2° between progress values 0.001 apart.
  - `FeatureTour()`: a `<section id="tour" aria-labelledby=…>` that
    renders, server-side, an `<ol>` of the six panels as **cards**
    (screenshot plus label, title, description and tip). Plus one shared
    `.tour-phone` element containing all six screenshots stacked
    (`data-step` on each).
  - `FeatureTourEnhancer()` (client):
    - **When it switches on:** only when JS runs,
      `matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)")`
      matches, and `IntersectionObserver` exists.
    - **On:** sets `data-tour="on"` on the section. Then on scroll
      (rAF-throttled, only while the section is near the viewport) it
      writes `--tour-p`, `--ry` and `--rx` and `data-step` onto the
      section.
    - **Off:** it removes everything when the media query stops matching.
- **CSS:**
  - With no `data-tour`, there are no special styles: a cards grid,
    always visible, no `opacity: 0` start.
  - `[data-tour="on"]`:
    - The section height is `calc(var(--steps) * 100vh)`.
    - An inner sticky stage (`top: 0; height: 100vh`) holds the phone in
      the centre with `transform: perspective(1200px) rotateY(var(--ry)) rotateX(var(--rx))`.
    - The screenshot with matching `data-step` is at `opacity: 1`, the
      others at 0.
    - The card text for the active step slides in (translateY/opacity).

- [ ] **Step 1: Write failing tests:**
  ```ts
  it("splits the guide into the six tour panels, in order, and the rest", () => { const { tour, rest } = splitGuide(GUIDE, TOUR_IDS); expect(tour.map(p => p.id)).toEqual([...TOUR_IDS]); expect(rest.length).toBe(GUIDE.length - 6); expect(rest.some(p => (TOUR_IDS as readonly string[]).includes(p.id))).toBe(false); });
  it("throws for an unknown tour id", () => expect(() => splitGuide(GUIDE, ["nope"])).toThrow());
  it("tourStep clamps and maps progress to steps", () => { expect(tourStep(-1, 6)).toBe(0); expect(tourStep(0, 6)).toBe(0); expect(tourStep(0.5, 6)).toBe(3); expect(tourStep(0.999, 6)).toBe(5); expect(tourStep(2, 6)).toBe(5); });
  it("phoneTilt stays in range and never jumps", () => { let prev = phoneTilt(0, 6); for (let p = 0.001; p <= 1; p += 0.001) { const t = phoneTilt(p, 6); expect(Math.abs(t.rotateY)).toBeLessThanOrEqual(18); expect(Math.abs(t.rotateY - prev.rotateY)).toBeLessThan(2); prev = t; } });
  ```
- [ ] **Step 2:** Run `npx vitest run lib/tour.test.ts` → FAIL.
- [ ] **Step 3:** Implement `lib/tour.ts`, then `FeatureTour`, the
  enhancer, the CSS and the `AppGuideSection` change.
- [ ] **Step 4:** `npm test`, typecheck and lint pass. Then check in the
  dev server:
  - At 1440, scrolling through the tour rotates the phone and swaps all
    six screens.
  - At 390, and with reduced motion, it shows cards.
  - Resizing from 1440 to 900 to 1440 mid-tour switches cleanly (Review
    Focus 5).
- [ ] **Step 5:** Commit `feat(tour): scroll-driven 3D phone feature tour with card fallback`.

---

### Task 6: Remaining sections and page order

**Files:**
- Modify: `app/page.tsx` (new order, insert `FeatureTour`),
  `components/sections.tsx`, `components/download-section.tsx`,
  `components/responders.tsx`, `components/cordova-map.tsx` (boundary
  style), `components/reviews.tsx`, `components/site-footer.tsx`,
  `components/showcase*.tsx`, `components/promo-video.tsx`,
  `app/globals.css`

**Interfaces:**
- Consumes: `.glass`, `.map-grid` and the tokens (Task 3); `CountUp`,
  `Reveal`.
- Page order (exact):
  `Hero, TickerBand, FeatureTour, AppGuideSection, GeofenceSection, RespondersSection, GlanceBand, HowItWorksSection, ShowcaseSection, DownloadSection, InstallGuideSection, AboutSection, ReviewsSection, FaqSection`,
  then `SiteFooter`. Keep the Halloween `HorrorDivider`s and
  `HalloweenLayer` (they render nothing out of season).
- **Signal strip:** the ticker becomes dark with teal dot separators.
- **Coverage:** the Leaflet frame becomes `.glass`. The boundary is
  styled `#3fe0c5`, weight 2, dash none.
- **Responders:** above the cards, a dotted connector row "SOS → Accept →
  Navigate → Resolve", whose line fills (`scaleX` 0→1) when revealed.
- **Stats:** larger `CountUp` numbers with a teal/red text-shadow glow.
- **How it works:** the steps sit on one horizontal line that fills as
  the section reveals (reuse `.steps-line`). The system video sits in a
  `.glass` frame with a soft teal and red radial light behind it.
- **Download:**
  - A `.glass` card, with `.glow-red` on the main button.
  - The QR code and release facts are unchanged.
  - **Hotline note moved out of any `Reveal`**, always in flow.
- **Install, about, reviews, FAQ, footer:** `.glass` panels with the
  staggered `Reveal` kept. The FAQ uses the existing `details` animation.

- [ ] **Step 1:** Add guards to `lib/hero-download.test.ts`:
  - `components/download-section.tsx`: the hotline text block isn't a
    descendant of `<Reveal`. Simple check: the index of the hotline
    sentence's first words ("life-threatening emergency") lies outside
    every `<Reveal`…`</Reveal>` span in the file.
  - `app/page.tsx`: the components appear in the exact order above
    (compare the index order).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement the section changes above.
- [ ] **Step 4:** `npm test`, typecheck and lint pass. Take a full-page
  screenshot (scroll through first so reveals trigger) at 1280 and 390,
  and check every section.
- [ ] **Step 5:** Commit `feat(sections): restyle all sections in the control-room design and reorder`.

---

### Task 7: Motion polish and safety

**Files:**
- Create: `components/motion-guard.tsx` (client, mounted once in
  `app/page.tsx`)
- Modify: `app/globals.css`

**Interfaces:**
- Produces: `MotionGuard()`, which renders `null` and:
  - **Pauses loops off screen:** observes elements with `[data-loop]` and
    sets `data-paused` when they're off screen or `document.hidden`. CSS
    sets `animation-play-state: paused` under `[data-paused]`. Add
    `data-loop` to the hero map, ticker and pulses.
  - **Cursor light:** on devices matching `(hover: hover) and (pointer: fine)`,
    it updates `--mx`/`--my` on the hovered `.glass` element (rAF, passive
    pointermove). CSS draws a soft radial highlight at
    `var(--mx) var(--my)` via `::before`.
- **Reduced motion:** in the existing `@media (prefers-reduced-motion: reduce)`
  block, add the radar, `.sos-ring`, the responder, the word reveal,
  `.map-outline` (shown fully drawn) and the cursor light. They become
  static and fully visible. Keep the existing intentional exceptions (the
  ticker and the reveal fades).

- [ ] **Step 1:** Implement `MotionGuard` and the CSS. There's no unit
  test, because the behaviour is DOM-only; it's verified in Task 8.
- [ ] **Step 2:** Typecheck and lint pass.
- [ ] **Step 3:** Commit `feat(motion): pause off-screen loops, cursor light, reduced-motion statics`.

---

### Task 8: Verification

- [ ] **Step 1:** Run `npm run typecheck && npm run lint && npm test && npm run build`.
  All pass, and the build shows `○ /`.
- [ ] **Step 2: No-JS check.** Use the headless Edge CDP script with
  `Emulation.setScriptExecutionDisabled({ value: true })` on the
  production build (`npm start`).
  - These are present and visible (non-zero box, computed
    `opacity: "1"`): `header a[href="#download"]`, the hero
    `DownloadButton` anchor, the Download section button, and the hotline
    sentence.
  - The tour shows six cards and no empty pinned space (section height
    below 3 × the viewport).
- [ ] **Step 3: Reduced-motion check.** Use
  `Emulation.setEmulatedMedia` with `prefers-reduced-motion: reduce`.
  The tour shows cards and `.sos-ring` has no running animation.
- [ ] **Step 4: Mobile check.** At 360×760,
  `scrollWidth === innerWidth`. The header Download button is visible,
  and screenshots show the hero isn't covered.
- [ ] **Step 5: Halloween check.** Fake the date to `2026-10-24` via an
  init script. The page has the `halloween` class, renders with no
  console errors, and the headings and body text stay readable
  (screenshot).
- [ ] **Step 6:** Commit any fixes:
  `fix(redesign): polish from verification`.
