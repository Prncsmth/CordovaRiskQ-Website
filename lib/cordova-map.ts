/**
 * Projects the real Cordova boundary and barangay locations into SVG
 * coordinates for the hero map. Equirectangular, with longitude scaled by
 * cos(latitude) so the shape keeps its true proportions; north is up.
 */
import { CORDOVA_BOUNDARY } from "./cordova-boundary";
import { CORDOVA_BARANGAYS } from "./geofence";

export type Projector = (lon: number, lat: number) => [number, number];

export const HERO_MAP = { width: 1200, height: 900, padding: 60 } as const;

export function makeProjector(width: number, height: number, padding: number): Projector {
  const lons = CORDOVA_BOUNDARY.map((p) => p[0]);
  const lats = CORDOVA_BOUNDARY.map((p) => p[1]);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);

  const spanX = (maxLon - minLon) * k;
  const spanY = maxLat - minLat;
  // One scale for both axes, so the shape is not stretched.
  const scale = Math.min((width - padding * 2) / spanX, (height - padding * 2) / spanY);
  const offsetX = (width - spanX * scale) / 2;
  const offsetY = (height - spanY * scale) / 2;

  return (lon, lat) => [offsetX + (lon - minLon) * k * scale, offsetY + (maxLat - lat) * scale];
}

const f = (n: number) => n.toFixed(1);

export function boundaryPath(project: Projector): string {
  return (
    CORDOVA_BOUNDARY.map(([lon, lat], i) => {
      const [x, y] = project(lon, lat);
      return `${i === 0 ? "M" : "L"}${f(x)} ${f(y)}`;
    }).join(" ") + " Z"
  );
}

export function barangayPoints(project: Projector): { name: string; x: number; y: number }[] {
  return CORDOVA_BARANGAYS.map((b) => {
    const [x, y] = project(b.longitude, b.latitude);
    return { name: b.name, x, y };
  });
}

/** A gentle curved path between two barangays, by name. */
export function responderRoute(project: Projector, from: string, to: string): string {
  const points = barangayPoints(project);
  const a = points.find((p) => p.name === from);
  const b = points.find((p) => p.name === to);
  if (!a || !b) throw new Error(`Unknown barangay: ${!a ? from : to}`);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  // Bow the route sideways a little, like a road rather than a ruler line.
  const nx = -dy * 0.25;
  const ny = dx * 0.25;
  return `M${f(a.x)} ${f(a.y)} C${f(a.x + dx * 0.3 + nx)} ${f(a.y + dy * 0.3 + ny)} ${f(a.x + dx * 0.7 + nx)} ${f(a.y + dy * 0.7 + ny)} ${f(b.x)} ${f(b.y)}`;
}
