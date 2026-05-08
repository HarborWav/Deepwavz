// 🌊 playlistBuilder_spotify_HarborEngine.ts
// -----------------------------------------------------------------------------
// DeepWavz · Harbor Engine — Spotify Supplier (Phase 2 — DIAGNOSTIC BUILD)
// -----------------------------------------------------------------------------

import { loadSpotifyTokens } from "@/Integrations/spotifyAuth_PKCE";
import { annotateTrackWithArtistMeta } from "@/Foundations/artistRegistry";
import { mapCanonicalGenreToSpotifySeed } from "@/Foundations/genre/spotifyGenreMap";
import * as ArtistBoathouse from "@/Foundations/artist/artistBoatHouse";
import { buildJourneySeedPools } from "@/Foundations/seedGarden/SeedGarden";




// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------

export type SpotifySeedInput = {
  seedGenres?: string[];
  seedArtists?: string[];
  seedTracks?: string[];
};

export type SpotifySupplierOptions = {
  accessToken: string;
  market?: string;
  limit?: number;
  minEnergy?: number;
  maxEnergy?: number;
  minValence?: number;
  maxValence?: number;
  seeds: SpotifySeedInput;
};

// ---------------------------------------------------------------------------
// 🎧 Spotify Supplier Track (AUTHORITATIVE SHAPE)
// ---------------------------------------------------------------------------
// Notes:
// • Artist identity MUST be preserved here
// • artistId / artists are required for:
//     – Artist Boat House
//     – Genre authority
//     – Brain de-duplication
// • No Audio Features agreement required
// • EV fields remain optional
// ---------------------------------------------------------------------------

export type SpotifySupplierTrack = {
  id: string;
  title: string;
  artist: string; // display name (primary)

  // ✅ AUTHORITATIVE ARTIST IDENTITY (NEW)
  artistId?: string;
  artists?: {
    id: string;
    name: string;
    uri?: string;
  }[];

  spotifyUri: string;
  source: "spotify";
  duration: number;

  // Optional / legacy
  energy?: number;
  valence?: number;
  popularity?: number;
  releaseDate?: string;

  // DeepWavz internal intent (non-authoritative)
  dwGenreIntent?: string[];
};

export type SpotifySupplierResult = {
  candidates: SpotifySupplierTrack[];
  meta: any;
};

// ---------------------------------------------------------------------------
// Journey Shape (local usage)
// ---------------------------------------------------------------------------

type Journey = {
  discovery?: number;
  duration?: number; // ⬅️ carry playlist duration explicitly
  selectedGenres?: string[];
  selectedArtists?: string[];
  currentMood?: string;
  desiredMood?: string;
  source?: string;
  [k: string]: any;
};

 
 // ---------------------------------------------------------------
// 🪣 POOL-SPECIFIC SHAPING (BROAD, NON-SEMANTIC)
// ---------------------------------------------------------------


async function spotifyGET<T>(
  path: string,
  accessToken: string,
  params?: Record<string, string>
): Promise<T> {
  const qs = params ? `?${new URLSearchParams(params).toString()}` : "";
  const url = `https://api.spotify.com${path}${qs}`;

  console.log("🌐 [HTTP] GET", url);

  const res = await fetch(url, {
    method: "GET",
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const txt = await res.text();
    console.error("❌ [HTTP] Spotify error", res.status, txt);
    throw new Error(`Spotify GET failed ${res.status}`);
  }

  const json = await res.json();
  console.log("📦 [HTTP] response keys:", Object.keys(json || {}));
  return json as T;
}

async function getValidSpotifyAccessToken(): Promise<string | null> {
  try {
    const tokens: any = await loadSpotifyTokens();
    if (!tokens) return null;

    // 🔧 Expiry check
    const now = Date.now();
    if (tokens.expiresAt && tokens.expiresAt > now) {
      return tokens.accessToken || null;
    }

    // 🔧 Refresh if expired
    const refreshed = await refreshSpotifyToken();
    return refreshed || null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// 🚀 ENGINE ENTRY
// ---------------------------------------------------------------------------


export async function getSpotifyCandidates(
  opts: SpotifySupplierOptions,
  journey: Journey
): Promise<SpotifySupplierResult> {
  console.log("🚀 [ENGINE] getSpotifyCandidates ENTRY", {
    opts,
    journey,
  });

  const accessToken =
    opts?.accessToken || (await getValidSpotifyAccessToken());

  console.log("🔐 [ENGINE] accessToken present:", !!accessToken);

  if (!accessToken) {
    console.warn("❌ [ENGINE] No access token");
    return { candidates: [], meta: { reason: "no token" } };
  }

  const pools = buildJourneySeedPools(journey);
  const market = opts?.market ?? "US";

  // ============================================================
  // 🌊 INSERTED LOG — CONFIRM POOLS BEFORE ANY PROCESSING
  // ============================================================
  console.log("🧭 [ENGINE] Pools received from SeedGarden:", pools);

  // -------------------------------------------------------------------------
  // 🌊 CONTEXT AWARENESS (CONSTRAINT ONLY — WINDOW WILL INTERPRET)
  // -------------------------------------------------------------------------



  const activity = journey?.activity;
  const environment = journey?.environment;

  // Light breadth controls (NOT emotional logic)
  const isCalmActivity = ["Meditating", "Resting", "Pre-bedtime", "Bedtime / Sleep"].includes(
    String(activity)
  );

  const isActiveActivity = ["Running", "Biking", "Working out", "Hiking"].includes(
    String(activity)
  );

  const isChildContext = environment === "children_space";
  const isEventContext = environment === "events";

  const poolResults = await Promise.all(
    pools.map(async pool => {
      console.log(`🎯 [POOL ${pool.__poolTag}] building request`, pool);

      try {
        // ⚠️ IMPORTANT:
        // Spotify recommendations ONLY accept canonical genre seeds.
        // Mood surfaces are internal to DeepWavz and MUST NOT be sent here.
        const SPOTIFY_SEED_WHITELIST = new Set([
          "acoustic",
          "blues",
          "country",
          "folk",
          "rock",
          "pop",
          "jazz",
          "hip-hop",
          "classical",
          "metal",
          "punk",
          "r-n-b",
          "soul",
          "reggae",
          "latin",
          "electronic",
          "dance",
          "indie",
          "ambient",
          "soundtracks",
        ]);

                // -------------------------------------------------------------------
        // ✅ SELECTIVE EDIT:
        // Use the canonical mapping file to convert UI genres → Spotify seeds
        // -------------------------------------------------------------------
        const mappedGenres =
          mapCanonicalGenreToSpotifySeed(pool.seedGenres ?? []);

        // 🔍 DEBUG — Inspect raw + mapped genres (diagnostics only)
        console.log(
          `🧭 [POOL ${pool.__poolTag}] incoming pool.seedGenres`,
          pool.seedGenres
        );
        console.log(
          `🗺️ [POOL ${pool.__poolTag}] mappedGenres`,
          mappedGenres
        );

        // Apply Spotify whitelist AFTER mapping (not before)
        const seed_genres = mappedGenres
          .filter(g => SPOTIFY_SEED_WHITELIST.has(g))
          .slice(0, 5);

        console.log(
          `🎧 [POOL ${pool.__poolTag}] genre seeds`,
          seed_genres
        );

        // -------------------------------------------------------------------
        // 🪣 POOL BREADTH SHAPING (SAFE, NON-EMOTIONAL)
        // -------------------------------------------------------------------

        let effectiveLimit = pool.limit;

        if (pool.__poolTag === "mid") {
          effectiveLimit += 10; // allow broader adjacency for Window analysis
        }

        if (isCalmActivity && pool.__poolTag === "early") {
          effectiveLimit -= 5;
        }

        if (isActiveActivity && pool.__poolTag === "late") {
          effectiveLimit += 5;
        }

        if (isChildContext) {
          effectiveLimit = Math.min(effectiveLimit, 30);
        }

        if (isEventContext) {
          effectiveLimit = Math.max(effectiveLimit, 40);
        }

        // -------------------------------------------------------------------
        // 🧭 BLOCK 3 — SEED DIVERSIFICATION (POOL-SPECIFIC)
        // -------------------------------------------------------------------

        const discovery = Number(journey?.discovery ?? 50);

        // Start with pool defaults
        let effectiveSeedGenres = [...seed_genres];
        let effectiveSeedArtists = [...(pool.seedArtists ?? [])];

        // DISCOVERY → SEED LOOSENING
        if (discovery >= 60 && pool.__poolTag === "mid") {
          effectiveSeedArtists = effectiveSeedArtists.slice(0, 1);
          effectiveSeedGenres = effectiveSeedGenres.slice(0, 4);
        }

        if (discovery >= 80 && pool.__poolTag === "mid") {
          effectiveSeedArtists = [];
        }

        // POOL-SPECIFIC SHAPING
        if (pool.__poolTag === "early") {
          effectiveSeedGenres = effectiveSeedGenres.slice(0, 2);
          effectiveSeedArtists = effectiveSeedArtists.slice(0, 2);
        }

        if (pool.__poolTag === "mid") {
          effectiveSeedGenres = effectiveSeedGenres.slice(0, 5);
        }

        if (pool.__poolTag === "late") {
          effectiveSeedGenres = effectiveSeedGenres.slice(0, 3);
          effectiveSeedArtists = effectiveSeedArtists.slice(0, 1);
        }

        // CHILD / EVENT SAFETY
        if (environment === "children_space") {
          effectiveSeedArtists = [];
          effectiveSeedGenres = effectiveSeedGenres.filter(
            g => g !== "metal" && g !== "punk"
          );
        }

        if (environment === "events") {
          effectiveSeedArtists = [];
          effectiveSeedGenres = effectiveSeedGenres.slice(0, 4);
        }

        console.log(`🧩 [POOL ${pool.__poolTag}] effective seeds`, {
          genres: effectiveSeedGenres,
          artists: effectiveSeedArtists,
          discovery,
        });

        // These variables are intentionally named to feed the backend call
        const seed_genres_final = effectiveSeedGenres;
        const seed_artists_final = effectiveSeedArtists;


        // -------------------------------------------------------
// 🎧 TRACK SEED OVERRIDE (EDITORIAL / NEIGHBORHOOD MODE)
// -------------------------------------------------------
console.log(`🔍 [POOL ${pool.__poolTag}] ENTER TRACK-SEED OVERRIDE`, {
  poolRaw: pool,
});

// FINAL SEED ARRAYS (LOCAL COPIES — DO NOT MUTATE ORIGINALS)
let seed_tracks_final: string[] = [];
let seed_artists_final_local: string[] = [];
let seed_genres_final_local: string[] = [];

// -------------------------------------------------------
// ✅ CORRECT SEED EXTRACTION
// Reads ONLY camelCase fields from SeedGarden.
// -------------------------------------------------------
if (Array.isArray(pool.seedTracks) && pool.seedTracks.length > 0) {
  seed_tracks_final = pool.seedTracks.slice(0, 5); // Spotify max
}

if (Array.isArray(pool.seedArtists) && pool.seedArtists.length > 0) {
  seed_artists_final_local = pool.seedArtists.slice(0, 5);
}

if (Array.isArray(pool.seedGenres) && pool.seedGenres.length > 0) {
  // NOTE: seed_genres_final_local already contains mapped + whitelisted genres
  seed_genres_final_local = seed_genres.slice(0, 3);
}

console.log(`🎛 [POOL ${pool.__poolTag}] EXTRACTED SEEDS`, {
  seed_tracks_final,
  seed_artists_final_local,
  seed_genres_final_local,
});

// -------------------------------------------------------------------
// 🛟 DEMO MODE — FORCE LIBRARY FALLBACK (NO SEEDS SENT)
// -------------------------------------------------------------------

const FORCE_LIBRARY_FALLBACK_FOR_DEMO = false;

// Decide what we are actually sending to the backendand did not get the tr
const outgoingSeedTracks = Array.isArray(seed_tracks_final)
  ? seed_tracks_final.slice(0, 5)
  : [];

const useTrackSeeds =
  outgoingSeedTracks.length > 0 && !FORCE_LIBRARY_FALLBACK_FOR_DEMO;

// If demo mode is ON, we zero-out all seeds to force library fallback
const seed_tracks_for_backend = FORCE_LIBRARY_FALLBACK_FOR_DEMO
  ? []
  : useTrackSeeds
  ? outgoingSeedTracks
  : [];

const seed_genres_for_backend = FORCE_LIBRARY_FALLBACK_FOR_DEMO
  ? []
  : useTrackSeeds
  ? []
  : seed_genres_final_local;

const seed_artists_for_backend = FORCE_LIBRARY_FALLBACK_FOR_DEMO
  ? []
  : useTrackSeeds
  ? []
  : seed_artists_final_local;

console.log("🚚 [POOL " + pool.__poolTag + "] outgoing Spotify seeds", {
  FORCE_LIBRARY_FALLBACK_FOR_DEMO,
  useTrackSeeds,
  seed_tracks_for_backend,
  seed_genres_for_backend,
  seed_artists_for_backend,
});

if (FORCE_LIBRARY_FALLBACK_FOR_DEMO) {
  console.log(
    `🛟 [POOL ${pool.__poolTag}] DEMO MODE ACTIVE — forcing library fallback (no seeds sent to backend)`
  );
}



                // -------------------------------------------------------------------
        // 🌐 BACKEND SUPPLIER CALL — SINGLE SOURCE OF TRUTH
        // -------------------------------------------------------------------
        const res = await fetch(
          "http://localhost:8888/api/spotify/candidates",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              accessToken,

              // Engine is now a pure supplier.
              // Emotional shaping happens in Framer.
              // Enrichment happens in Backend.
              // Engine never enriches or interprets emotion.

              seed_tracks: seed_tracks_for_backend,
              seed_genres: seed_genres_for_backend,
              seed_artists: seed_artists_for_backend,

              limit: effectiveLimit,
              market,
            }),
          }
        );

        if (!res.ok) {
          console.error(
            `❌ [POOL ${pool.__poolTag}] backend request failed`,
            res.status
          );
          return [];
        }

        const data = await res.json();

        // 🔒 BACKEND IS AUTHORITY
        // Expect already-enriched tracks.
        const tracks = Array.isArray(data?.candidates)
          ? data.candidates.filter((t: any) => t && t.emotionKey)
          : [];

// -------------------------------------------------------------
// 🛫 SEND TRACKS TO BACKEND FOR PERSISTENCE (NEW, ADDITIVE)
// -------------------------------------------------------------
try {
  await fetch("http://localhost:8888/api/store-tracks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tracks }),
  });
} catch (err) {
  console.error("❌ [ENGINE] Failed sending tracks to backend store:", err);
}

console.log(
  `📀 [POOL ${pool.__poolTag}] enriched tracks returned (backend):`,
  tracks.length
);

// -------------------------------------------------------------------
// 🛟 ARTIST BOAT HOUSE HYDRATION (WRITE-ONLY, NON-BLOCKING)
// -------------------------------------------------------------------





tracks.forEach((t: any) => {
  try {
    const spotifyArtistId =
      t.artistId ?? t.artists?.[0]?.id;

    const artistName =
      t.artist ?? t.artists?.[0]?.name;

    if (!spotifyArtistId || !artistName) return;

    // 🔎 Resolve canonical key
    const dwArtistKey = ArtistBoathouse.resolveArtistKey
      ? ArtistBoathouse.resolveArtistKey(artistName)
      : undefined;

    const existingId =
      dwArtistKey &&
      ArtistBoathouse.getSpotifyArtistId
        ? ArtistBoathouse.getSpotifyArtistId(dwArtistKey)
        : undefined;

    console.log("🧪 [AB HYDRATION CHECK]", {
      artistName,
      artistKey: dwArtistKey,
      hasSpotifyArtistId: !!spotifyArtistId,
      foundInBoatHouse: !!existingId,
    });

    // 🔐 Attach ONLY if missing
    if (
      dwArtistKey &&
      spotifyArtistId &&
      !existingId &&
      ArtistBoathouse.attachSpotifyArtistId
    ) {
      ArtistBoathouse.attachSpotifyArtistId(
        dwArtistKey,
        spotifyArtistId
      );
    }
  } catch {
    // silent, write-only
  }
});

return tracks.map((t: any) => ({
  ...t,
  __dwGenreIntent: pool.__uiGenreIntent ?? [],
}));
} catch (err) {
  console.error(`❌ [POOL ${pool.__poolTag}] failed`, err);
  return [];
}
})
);

console.log(
  "🧪 [ENGINE] poolResults lengths:",
  poolResults.map(p => p.length)
);

// -------------------------------------------------------------------
// 🧬 MERGE FIX — PRESERVE POOL CONTRIBUTION (INTERLEAVE + CAP)
// Purpose:
// • Prevent one pool (often library-heavy) from dominating the final list
// • Keep seeding influence visible by guaranteeing representation
// • No ranking changes; only merge strategy
// -------------------------------------------------------------------

// 🔑 ENTROPY: shuffle WITHIN pools only (no cross-pool mixing)
function shuffleArray<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const totalCap = Math.max(1, Number(opts?.limit ?? 80));
const poolCount = Math.max(1, poolResults.length);

// Cap per pool so early pools can’t flood the merged list
const perPoolCap = Math.max(5, Math.ceil(totalCap / poolCount));

// Apply cap per pool + entropy inside pool
const cappedPools = poolResults.map(p =>
  Array.isArray(p) ? shuffleArray(p).slice(0, perPoolCap) : []
);

console.log(
  "🧪 [ENGINE][ENTROPY CHECK] cappedPools snapshot:",
  cappedPools.map((p, i) => ({
    poolIndex: i,
    sample: p.slice(0, 5).map(
      t => `${t.artist ?? t.artists?.[0]?.name} – ${t.title ?? t.name}`
    ),
  }))
);


// Interleave pools round-robin to preserve pool identity
const interleaved: any[] = [];
let round = 0;

while (interleaved.length < totalCap) {
  let pushedThisRound = 0;

  for (let i = 0; i < cappedPools.length; i++) {
    const item = cappedPools[i][round];
    if (item) {
      interleaved.push(item);
      pushedThisRound++;
      if (interleaved.length >= totalCap) break;
    }
  }

  if (pushedThisRound === 0) break; // no pools had anything at this round
  round++;
}

// Dedupe while preserving order (prevents repeats across pools)
const seen = new Set<string>();
const merged = interleaved.filter((t: any) => {
  const key = String(
    t?.id ??
    t?.spotifyUri ??
    t?.uri ??
    `${t?.artist ?? ""}::${t?.title ?? t?.name ?? ""}`
  );
  if (!key || key === "::") return false;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

console.log("🧬 [ENGINE] merged candidate count:", merged.length);

console.log(
  "🧬 [ENGINE] merged candidates (titles):\n",
  merged
    .map(t => `${t.artist ?? t.artists?.[0]?.name} – ${t.title ?? t.name}`)
    .join("\n")
);

// -------------------------------------------------------------------
// 🧭 JOURNEY POSITION INJECTION (SAFE, ADDITIVE)
// Purpose:
// • Give Brain a continuous axis to sort against
// • Replace FIFO dominance with journey-aware ordering
// • No EV / Spotify audio features required
// -------------------------------------------------------------------
const total = Math.max(1, merged.length);

const normalized: SpotifySupplierTrack[] = merged.map((t: any, idx: number) => ({
  ...t, // ✅ PRESERVE ALL ENGINE + CULTURAL METADATA

  id: t.id,
  title: t.title ?? t.name,
  artist: t.artist ?? t.artists?.[0]?.name ?? "Unknown",
  spotifyUri: t.spotifyUri ?? t.uri,
  source: "spotify",
  duration: t.duration ?? Math.floor((t.duration_ms ?? 0) / 1000),
  popularity: t.popularity,
  dwGenreIntent: t.__dwGenreIntent ?? t.dwGenreIntent ?? [],

  // 🔑 THE KEY YOU WERE MISSING FOR WEEKS
  __journeyPosition: idx / (total - 1),
}));

console.log("🚢 [ENGINE] RETURNING", {
  candidates: normalized.length,
});

return {
  candidates: normalized,
  meta: {
    poolCounts: poolResults.map(p => p.length),
    returned: normalized.length,
  },
};
} // ✅ CLOSE getSpotifyCandidates()

// -----------------------------------------------------------------------------
// 🧭 DEEPWAVZ HARBOR ENGINE — MODEL FOOTER (LOCKED)
// -----------------------------------------------------------------------------





//
// PURPOSE
// -------
// This file is a SUPPLIER ONLY.
// It fetches Spotify material into a bounded candidate ocean.
// It does NOT decide emotion, journey, or discovery.
//
// CORE MODEL (DO NOT DRIFT)
// -------------------------
// • Mood surfaces define emotional truth
// • Context surfaces define situational texture
// • Life events define emotional container (bucket-scoped override)
// • Genre defines stylistic boundary via provenance, not recommendation
// • Artist reference personalizes without collapsing diversity
//
// • Seeds describe the room
// • Buckets decide how we walk through it
// • Spotify only shows us what is already inside
//
// SEEDS (NORMAL CASE)
// -------------------
// 1. Primary mood surface
// 2. Secondary mood surface
// 3. Context surface (activity / environment)
// 4. Genre boundary (NOT a driver; enforced via source & validation)
// 5. Optional artist reference
//
// LIFE EVENTS
// -----------
// • Life events are NOT peer seeds
// • A life event becomes the emotional container for a bucket
// • When active, it supersedes the seed stack for that bucket
// • Mood + context are interpreted THROUGH the life event
//
// BUCKETS
// -------
// • Buckets are NOT seeds
// • Buckets are structural passes (early / mid / late)
// • Buckets control emphasis, looseness, and pacing
//
// DISCOVERY & POPULARITY
// ----------------------
// • Discovery NEVER introduces unexpected tracks
// • Discovery only reshuffles within expectation
// • Popularity is a safety rail, not a steering wheel
//
// SPOTIFY ROLE (NON-NEGOTIABLE)
// -----------------------------
// • Spotify is a catalog + surface provider ONLY
// • Spotify never infers mood
// • Spotify never controls transitions
// • Spotify never decides discovery
//
// FAILURE MODES TO AVOID
// ----------------------
// ❌ Genre-first recommendation logic
// ❌ Bucket-as-seed leakage
// ❌ Life event treated as peer seed
// ❌ Surprise masquerading as discovery
//
// If this file appears to "underperform":
// → the issue is upstream seed composition
// → NOT Spotify volume
// → NOT genre breadth
//
// This footer is authoritative.
// Any future edits MUST conform to this model.
// -----------------------------------------------------------------------------
