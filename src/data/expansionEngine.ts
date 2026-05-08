// ============================================================================
// 🎯 expansionEngine.ts — FRONTEND SUPPLY GAP ENGINE
// Location: /src/data/expansionEngine.ts
// ============================================================================

export type Track = {
  artist?: string;
  artists?: { name: string }[];
  artistRing?: number;
};

export type ExpansionTarget = {
  artist: string;
  ring: number;
  currentCount: number;
  targetCount: number;
  needed: number;
};

// 🎯 RING TARGET CAPS (LOCKED)
function getRingCap(ring: number) {
  if (ring === 0) return 9;
  if (ring === 1) return 7;
  if (ring === 2) return 5;
  return 0;
}

// ----------------------------------------------------------------------------
// BUILD EXPANSION TARGETS (PURE FUNCTION)
// ----------------------------------------------------------------------------
export function buildExpansionTargets(norm: Track[]): ExpansionTarget[] {
  const stats: Record<
    string,
    { artist: string; ring: number; count: number }
  > = {};

  for (const t of norm) {
    const artist =
      (t.artist || t.artists?.[0]?.name || "").toLowerCase();
    if (!artist) continue;

    const ring = t.artistRing;
    if (ring === undefined) continue;

    if (!stats[artist]) {
      stats[artist] = {
        artist,
        ring,
        count: 0,
      };
    }

    stats[artist].count++;
  }

  const targets: ExpansionTarget[] = [];

  for (const key in stats) {
    const d = stats[key];
    const cap = getRingCap(d.ring);

    if (d.ring <= 2 && d.count < cap) {
      targets.push({
        artist: d.artist,
        ring: d.ring,
        currentCount: d.count,
        targetCount: cap,
        needed: cap - d.count,
      });
    }
  }

  return targets.sort((a, b) => {
    if (a.currentCount !== b.currentCount) {
      return a.currentCount - b.currentCount;
    }
    return a.ring - b.ring;
  });
}