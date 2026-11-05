/** The scroll-driven 3D feature tour: which guide panels it shows and the phone's motion. */

/** The key features shown in the 3D tour, in order. The rest stay in the guide rail. */
export const TOUR_IDS = ["sign-in", "sos", "no-signal", "report", "geofence", "track"] as const;

export function splitGuide<T extends { id: string }>(guide: readonly T[], ids: readonly string[]) {
  const tour = ids.map((id) => {
    const panel = guide.find((p) => p.id === id);
    if (!panel) throw new Error(`Tour panel "${id}" is not in the guide`);
    return panel;
  });
  const rest = guide.filter((p) => !ids.includes(p.id));
  return { tour, rest };
}

/** Which step is active for scroll progress 0..1 across the pinned tour. */
export function tourStep(progress: number, count: number): number {
  const p = Math.min(Math.max(progress, 0), 1);
  return Math.min(count - 1, Math.floor(p * count));
}

/**
 * The phone swings like a pendulum as you scroll: across each step it turns
 * from one side to the other, so the motion never jumps between steps.
 */
export function phoneTilt(progress: number, count: number): { rotateY: number; rotateX: number } {
  const p = Math.min(Math.max(progress, 0), 1);
  const swing = Math.cos(Math.PI * p * count);
  return { rotateY: -18 * swing, rotateX: 2 + 4 * swing };
}
