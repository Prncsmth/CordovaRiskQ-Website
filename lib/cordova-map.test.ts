import { describe, expect, it } from "vitest";
import { CORDOVA_BOUNDARY } from "./cordova-boundary";
import { barangayPoints, boundaryPath, HERO_MAP, makeProjector, responderRoute } from "./cordova-map";
import { CORDOVA_BARANGAYS } from "./geofence";

const p = makeProjector(1200, 900, 60);
const pts = CORDOVA_BOUNDARY.map(([lo, la]) => p(lo, la));

function coords(d: string): [number, number][] {
  const nums = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  const out: [number, number][] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) out.push([nums[i], nums[i + 1]]);
  return out;
}

describe("makeProjector", () => {
  it("fits inside the padded box", () =>
    pts.forEach(([x, y]) => {
      expect(x).toBeGreaterThanOrEqual(59.9);
      expect(x).toBeLessThanOrEqual(1140.1);
      expect(y).toBeGreaterThanOrEqual(59.9);
      expect(y).toBeLessThanOrEqual(840.1);
    }));

  it("touches the padding on at least one axis (uniform scale)", () => {
    const xs = pts.map((q) => q[0]);
    const ys = pts.map((q) => q[1]);
    const spanX = Math.max(...xs) - Math.min(...xs);
    const spanY = Math.max(...ys) - Math.min(...ys);
    expect(Math.max(spanX / 1080, spanY / 780)).toBeCloseTo(1, 2);
  });

  it("keeps the real aspect ratio (cos-latitude corrected)", () => {
    const lons = CORDOVA_BOUNDARY.map((q) => q[0]);
    const lats = CORDOVA_BOUNDARY.map((q) => q[1]);
    const lonSpan = Math.max(...lons) - Math.min(...lons);
    const latSpan = Math.max(...lats) - Math.min(...lats);
    const midLat = ((Math.max(...lats) + Math.min(...lats)) / 2) * (Math.PI / 180);
    const xs = pts.map((q) => q[0]);
    const ys = pts.map((q) => q[1]);
    const ratio = (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys));
    const expected = (lonSpan * Math.cos(midLat)) / latSpan;
    expect(Math.abs(ratio / expected - 1)).toBeLessThan(0.01);
  });

  it("puts north at the top", () => {
    const north = CORDOVA_BOUNDARY.reduce((a, b) => (b[1] > a[1] ? b : a));
    const south = CORDOVA_BOUNDARY.reduce((a, b) => (b[1] < a[1] ? b : a));
    expect(p(north[0], north[1])[1]).toBeLessThan(p(south[0], south[1])[1]);
  });
});

describe("boundaryPath", () => {
  it("is closed and uses every boundary point", () => {
    const d = boundaryPath(p);
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    expect(d.split(/[MLZ]/).filter((s) => s.trim()).length).toBe(CORDOVA_BOUNDARY.length);
  });
});

describe("barangayPoints", () => {
  it("has one point per barangay", () => expect(barangayPoints(p).length).toBe(CORDOVA_BARANGAYS.length));
});

describe("responderRoute", () => {
  it("starts and ends at the named barangays", () => {
    const points = barangayPoints(p);
    const from = points.find((b) => b.name === "Bangbang")!;
    const to = points.find((b) => b.name === "Buagsong")!;
    const c = coords(responderRoute(p, "Bangbang", "Buagsong"));
    expect(Math.abs(c[0][0] - from.x)).toBeLessThan(0.1);
    expect(Math.abs(c[0][1] - from.y)).toBeLessThan(0.1);
    expect(Math.abs(c[c.length - 1][0] - to.x)).toBeLessThan(0.1);
    expect(Math.abs(c[c.length - 1][1] - to.y)).toBeLessThan(0.1);
  });

  it("throws for an unknown barangay", () => expect(() => responderRoute(p, "Nowhere", "Bangbang")).toThrow());
});

describe("HERO_MAP", () => {
  it("matches the hero SVG size", () => expect(HERO_MAP).toEqual({ width: 1200, height: 900, padding: 60 }));
});
