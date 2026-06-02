// ============================================================================
// 🎯 BLOCK: FIVE-SEED UNIVERSAL SUPERCLUSTER (EDIT INSIDE THIS BLOCK ONLY)
// ============================================================================

type Journey = any;

type SeedRow = {
  __poolTag: string;
  seedTracks: string[];
  seedArtists: string[];
  seedGenres: string[];
  limit: number;
};
export function buildJourneySeedPools(journey: Journey): SeedRow[] {
  console.log("🧭 [SEED] buildJourneySeedPools — USER-WORLD MODE (NO SPOTIFY SEEDS)");

  // 🚫 No seeds. We force backend fallback (saved/top/recent).
  const seeds: string[] = [];

  return [
    {
      __poolTag: "user_world_fallback",
      seedTracks: seeds,
      seedArtists: [],
      seedGenres: [],
      limit: 100,
    },
  ];
}

// ============================================================================
// 🎯 END BLOCK: FIVE-SEED UNIVERSAL SUPERCLUSTER
// ============================================================================
