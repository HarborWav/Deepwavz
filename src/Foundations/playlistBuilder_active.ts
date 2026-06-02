// ============================================================================
// 🌊 DeepWavz — Playlist Builder (20% Fine-Tuning Active)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Take slot-based pools from Mood Brain
//   • Select ONE winner per slot using soft 20% rules
//   • NEVER filter — Mood Brain already filtered
//   • Returns playlist + slotPools (for Remix later)
// ============================================================================

export type SlotPool = {
  slotIndex: number;
  emotion: string;
  intensity: "F1" | "F2";
  candidates: NormalizedTrack[];
};

export type NormalizedTrack = {
  id: string;
  title: string;
  artist: string;
  durationMs: number;

  // Optional identity fields from local / Spotify / enriched pipelines
  trackId?: string;

  popularity?: number;
  rhythmicContinuity?: boolean;
  energyVolatility?: string;
  cognitiveLoad?: string;

  // Optional musical/enrichment fields used by builder scoring
  energy?: number;

  spotifyUri?: string;
  source?: "spotify" | "local";

  // Optional artist enrichment used by builder scoring
  dw_artistKey?: string;

  // --- enrichment fields coming from server store ---
  primaryGenre?: string;
  arcPhase?: string;
  movementPulse?: string;

  culturalEnvironment?: string;
  culturalEnvironmentSecondary?: string;

  artistRing?: number;
  textureClass?: string;
};

export type Journey = {
  discovery: number;
  environment?: string;
  market?: string;
};

export type PlaylistBuilderResult = {
  playlist: NormalizedTrack[];
  slotPools: SlotPool[];
  meta: { status: "ok"; source: "spotify" };
};

// ============================================================================
// 🎯 Winner Selection — 20% Fine-Tuning Rules (REVISION)
// ============================================================================
const ENABLE_ARTIST_ROTATION = true;

function chooseWinner(
  pool: NormalizedTrack[],
  journey: Journey,
  isLateStage: boolean,
  previousTrack: NormalizedTrack | null
): NormalizedTrack {

  if (pool.length === 1) return pool[0];

  const disc = journey.discovery ?? 50;

// 🔵 NEW — canonical track key (LOCKED)
const getTrackKey = (t: any): string | null => {
  if (t.id && typeof t.id === "string") return t.id;

  if (t.spotifyUri && typeof t.spotifyUri === "string") {
    const parts = t.spotifyUri.split(":");
    if (parts.length === 3) return parts[2];
  }

  if (t.trackId && typeof t.trackId === "string") return t.trackId;

  if (t.artist && t.title) return `${t.artist}::${t.title}`;

  return null;
};

  return pool
    .map(t => {

      let score = 0;

      // ------------------------------------------------
      // SESSION FATIGUE (soft penalty, non-blocking)
      // ------------------------------------------------
      try {
        const sessionUsage = JSON.parse(
          sessionStorage.getItem("dw_session_track_usage") || "{}"
        );

const trackKey = getTrackKey(t);

        if (trackKey && sessionUsage[trackKey]) {
          const usageCount = sessionUsage[trackKey];
          score -= usageCount * 0.15;
        }
      } catch (err) {
        // silent fail
      }

      // ------------------------------------------------
      // CROSS-SESSION FATIGUE (light recency penalty)
      // ------------------------------------------------
      try {
        const recentRaw = localStorage.getItem("dw_recent_track_usage") || "{}";
        const recent = JSON.parse(recentRaw);

        const trackKey =
          t.id ||
          t.trackId ||
          (t.artist && t.title ? `${t.artist}::${t.title}` : null);

        if (trackKey && recent[trackKey]) {
          const lastUsed = recent[trackKey].lastUsed;
          const now = Date.now();
          const deltaMs = now - lastUsed;

          // decay windows (tunable later)
          if (deltaMs < 30 * 60 * 1000) {
            score -= 0.25; // very recent
          } else if (deltaMs < 2 * 60 * 60 * 1000) {
            score -= 0.15;
          } else if (deltaMs < 24 * 60 * 60 * 1000) {
            score -= 0.05;
          }
        }
      } catch (err) {
        // silent fail
      }

     // ------------------------------------------------
// SAVED PLAYLIST COOLDOWN (hard gate via penalty)
// ------------------------------------------------
try {
  const history = JSON.parse(
    localStorage.getItem("dw_track_history") || "{}"
  );

  // 🔴 FIX — normalize to Spotify ID when possible
  const extractSpotifyId = (t: any): string | null => {
    if (t.id && typeof t.id === "string") return t.id;

    if (t.spotifyUri && typeof t.spotifyUri === "string") {
      const parts = t.spotifyUri.split(":");
      return parts.length === 3 ? parts[2] : null;
    }

    if (t.trackId && typeof t.trackId === "string") return t.trackId;

    if (t.artist && t.title) return `${t.artist}::${t.title}`;

    return null;
  };

  const trackKey = extractSpotifyId(t);

  if (trackKey && history[trackKey]) {
    const lastIndex = history[trackKey].lastUsedPlaylistIndex;
    const currentIndex = Number(
      localStorage.getItem("dw_playlist_counter") || 0
    );

    if (currentIndex - lastIndex < 3) {
      score -= 100; // hard block for 3 playlists
    }
  }
} catch (err) {
  // silent fail
}
      // ------------------------------------------------
      // 0) Artist Ring Preference (NEW)
      // ------------------------------------------------
      const ring = t.artistRing ?? 5;

      // Discovery → allowed ring
      let maxRing = 4;

      if (disc <= 20) maxRing = 0;
      else if (disc <= 40) maxRing = 1;
      else if (disc <= 60) maxRing = 2;
      else if (disc <= 80) maxRing = 3;
      else maxRing = 4;

      const fallbackRing = Math.min(maxRing + 1, 4);

      // Ring eligibility
      if (ring <= maxRing) {
        score += 1; // preferred rings
      }
      else if (ring === fallbackRing) {
        score -= 1; // fallback ring (allowed if needed)
      }
      else if (ring !== 5) {
        score -= 100; // outside discovery range
      }


      // ------------------------------------------------
      // 1) Discovery vs popularity
      // ------------------------------------------------
      const pop = t.popularity ?? 50;

      if (disc <= 30) score += pop * 0.02;
      else if (disc >= 70) score += (100 - pop) * 0.02;


      // ------------------------------------------------
      // 2) Rhythmic continuity
      // ------------------------------------------------
      if (t.rhythmicContinuity) score += 1;

      if (previousTrack?.rhythmicContinuity && t.rhythmicContinuity)
        score += 0.5;


      // ------------------------------------------------
      // 3) Energy volatility shaping
      // ------------------------------------------------
      const vol = t.energyVolatility ?? "stable";

      if (!isLateStage) {
        if (vol === "explosive") score -= 3;
        if (vol === "moderate") score -= 1;
      } else {
        if (vol === "explosive") score += 1;
      }


      // ------------------------------------------------
      // 4) Cognitive load shaping
      // ------------------------------------------------
      if (t.cognitiveLoad === "low") score += 0.5;


      // ------------------------------------------------
      // 5) Cultural Environment Matching
      // ------------------------------------------------

      const env = journey.environment?.toLowerCase() ?? "";

      if (t.culturalEnvironment && env.includes(t.culturalEnvironment))
        score += 1.0;

      if (t.culturalEnvironmentSecondary && env.includes(t.culturalEnvironmentSecondary))
        score += 0.5;

// ------------------------------------------------
// 🔵 5.5) Transition Guard (NEW)
// ------------------------------------------------
if (previousTrack) {
  const prevEnergy = previousTrack.energy ?? 0.5;
  const currEnergy = t.energy ?? 0.5;

  const energyDiff = Math.abs(currEnergy - prevEnergy);

  if (energyDiff > 0.25) score -= 2;
  if (energyDiff > 0.4) score -= 4;

  if (energyDiff < 0.15) score += 0.5;
}


      // ------------------------------------------------
      // 6) Movement Pulse Smoothing
      // ------------------------------------------------

      if (previousTrack?.movementPulse && t.movementPulse) {

        if (previousTrack.movementPulse === t.movementPulse)
          score += 0.6;

        else
          score -= 0.2;
      }


        // ------------------------------------------------
      // 7) Arc Phase Transition Smoothing
      // ------------------------------------------------

      const arcOrder = ["early","rise","lift","peak","late","landing","universal"];

      if (previousTrack?.arcPhase && t.arcPhase) {

        const prevIndex = arcOrder.indexOf(previousTrack.arcPhase);
        const curIndex = arcOrder.indexOf(t.arcPhase);

        const diff = Math.abs(prevIndex - curIndex);

        if (diff === 0) score += 0.5;
        else if (diff === 1) score += 0.3;
        else if (diff >= 3) score -= 0.5;
      }


      // ------------------------------------------------
      // 8) Genre adjacency smoothing
      // ------------------------------------------------

      if (previousTrack?.primaryGenre && t.primaryGenre) {

        if (previousTrack.primaryGenre === t.primaryGenre)
          score += 0.5;

        else
          score -= 0.2;
      }


      // ------------------------------------------------
      // 9) Texture smoothing (NEW)
      // ------------------------------------------------

      if (previousTrack?.textureClass && t.textureClass) {

        if (previousTrack.textureClass === t.textureClass)
          score += 0.4;

        else
          score -= 0.15;
      }


      // ------------------------------------------------
      // 10) Artist rotation
      // ------------------------------------------------

      if (ENABLE_ARTIST_ROTATION && previousTrack?.artist === t.artist)
        score -= 2;

// ------------------------------------------------
// 11) Cross-playlist artist rotation (NEW)
// ------------------------------------------------

try {
  const artistHistory = JSON.parse(
    localStorage.getItem("dw_artist_history") || "{}"
  );

  const artistKey = t.dw_artistKey || t.artist?.toLowerCase();
  const lastUsed = artistHistory[artistKey]?.lastUsed;

  if (lastUsed) {
    const elapsed = Date.now() - lastUsed;

    // ~ recent playlists window (tune later)
    const RECENT_WINDOW_MS = 1000 * 60 * 60 * 2;

    if (elapsed < RECENT_WINDOW_MS) {
      score -= 100; // hard block (skip 2 playlists)
    }
  }
} catch (err) {
  // silent fail (non-breaking)
}

      return { track: t, score };

    })
    // ------------------------------------------------
    // 🎯 CONFIDENCE GATE (NEW)
    // ------------------------------------------------
    .filter(x => x.score > -50)
    .sort((a,b)=>b.score-a.score)
    .slice(0, 5) // 🎯 top-N candidates
    .reduce((acc, cur) => {
      const safeScore = Math.max(cur.score, 0.001); // avoid zero weight
      acc.total += safeScore;
      acc.items.push({ ...cur, score: safeScore });
      return acc;
    }, { total: 0, items: [] as { track: NormalizedTrack; score: number }[] })
    .items
    .reduce((selected, cur, i, arr) => {
      if (selected) return selected;

      const total = arr.reduce((sum, x) => sum + x.score, 0);
      const r = Math.random() * total;

      let cumulative = 0;
      for (let item of arr) {
        cumulative += item.score;
        if (r <= cumulative) {
          return item;
        }
      }

      return arr[0]; // fallback safety
    }, null as { track: NormalizedTrack; score: number } | null)
    ?.track;
}
// ============================================================================
// 🧭 NEW — ORCHESTRATOR (Feb 21 store-shopping wiring)
// ============================================================================
import { resolveJourneyFrame } from "@/Foundations/journeyFrameResolver";
import { buildMoodJourneyBuckets } from "@/Foundations/brainMoodPlaylist";
import frontEndStore from "@/data/bayside_frontend_store.json";
import { getSpotifyCandidates } from "@/Foundations/playlistBuilder_spotify_HarborEngine";

export async function buildPlaylist(journey) {
  try {
    console.log("🟨 [ORCHESTRATOR] ENTRY — journey:", journey);

        // ------------------------------------------------------------
    // 0) HYBRID ENGINE TRIGGER (critical step)
    // ------------------------------------------------------------
    // This does NOT return tracks in hybrid mode.
    // It simply triggers backend → Spotify → enrichment → JSON update.
    // We ALWAYS run this before loading the store.
    try {
      console.log("🟧 [ORCHESTRATOR] Triggering Engine (hybrid mode)...");
      await getSpotifyCandidates(
        { limit: 150, market: journey.market || "US" } as any, // lightweight trigger
        journey
      );
      console.log("🟧 [ORCHESTRATOR] Engine trigger complete.");
    } catch (engineErr) {
      console.error("❌ [ORCHESTRATOR] Engine trigger failed:", engineErr);
    }

    // ------------------------------------------------------------
    // 1) Resolve JourneyFrame
    // ------------------------------------------------------------
    const frame = resolveJourneyFrame(journey);
    console.log("🟨 [ORCHESTRATOR] journeyFrame:", frame);

       // ------------------------------------------------------------
    // 2) Load full front-end JSON store (ALL tracks)
    // ------------------------------------------------------------
    let allTracks = [];
    const store: any = frontEndStore;

    if (Array.isArray(store)) allTracks = store;
    else if (Array.isArray(store.tracks)) allTracks = store.tracks;

    console.log("🟨 [ORCHESTRATOR] Loaded front-end store size:", allTracks.length);

       // ------------------------------------------------------------
    // 3) Mood Brain buckets (80% logic)
    // ------------------------------------------------------------
    console.log("🟨 [ORCHESTRATOR] Calling Mood Brain...");
    const slotPools = buildMoodJourneyBuckets(allTracks, frame as any, journey);
    console.log("🟨 [ORCHESTRATOR] slotPools returned:", slotPools?.length);

    // ------------------------------------------------------------
    // 4) Playlist Builder (20% logic)
    // ------------------------------------------------------------
    console.log("🟨 [ORCHESTRATOR] Calling 20% Builder...");
    const result = buildPlaylistFromMoodBrain(slotPools as any, journey);

    console.log("🟨 [ORCHESTRATOR] Playlist size:", result.playlist.length);

    return {
      playlist: result.playlist,
      slotPools: result.slotPools,
      meta: result.meta,
    };

  } catch (err) {
    console.error("❌ [ORCHESTRATOR] FAILED", err);
    return {
      playlist: [],
      slotPools: [],
      meta: { status: "error", source: "frontend" },
    };
  }
}


// ============================================================================
// 🌊 Public API — Build Playlist From Mood Brain Output
// ============================================================================

export function buildPlaylistFromMoodBrain(
  slotPools: SlotPool[],
  journey: Journey
): PlaylistBuilderResult {

  console.log("🟦 [BUILDER] ENTRY — journey:", journey);

  console.log(
    "🟦 [BUILDER] slotPools summary:",
    Array.isArray(slotPools)
      ? slotPools.map(s => ({
          slotIndex: s.slotIndex,
          emotion: s.emotion,
          intensity: s.intensity,
          candidateCount: s.candidates?.length ?? 0
        }))
      : "❌ NOT AN ARRAY"
  );

   // Load front-end library size
  let lib = [];
  const store: any = frontEndStore;

  if (Array.isArray(store)) lib = store;
  else if (Array.isArray(store.tracks)) lib = store.tracks;

  console.log("🟦 [BUILDER] front-end library size:", lib.length);

  // If slotPools missing → playlist will be empty
  if (!Array.isArray(slotPools) || slotPools.length === 0) {
    console.log("🟥 [BUILDER] slotPools EMPTY → returning empty playlist");
    return { playlist: [], slotPools: [], meta: { status: "ok", source: "spotify" } };
  }

  const playlist: NormalizedTrack[] = [];
  const usedIds = new Set<string>();
  const usedArtists = new Set<string>();   // ✅ NEW: prevent duplicate artists across playlist
  const lastThree = Math.max(0, slotPools.length - 3);

  let previousTrack: NormalizedTrack | null = null;

  for (const slot of slotPools) {
    const pool = Array.isArray(slot.candidates) ? slot.candidates : [];
    console.log(`🟪 [BUILDER] Slot ${slot.slotIndex} pool size:`, pool.length);

    if (pool.length === 0) {
      console.log(`🟥 [BUILDER] Slot ${slot.slotIndex} has NO candidates.`);
      continue;
    }

    const isLateStage = slot.slotIndex >= lastThree;

    const filteredPool = pool.filter(t => {
      const rid =
        t.id ||
        t.trackId ||
        (t.artist && t.title ? `${t.artist}::${t.title}` : null);

      const pop = t.popularity ?? 50;

      return (
        rid &&
        !usedIds.has(rid) &&
        !usedArtists.has(t.artist) &&
        pop >= 30
      );
    });

    if (!filteredPool.length) {
      console.log(
        `⚠️ [BUILDER] Slot ${slot.slotIndex}: NO UNUSED TRACKS AVAILABLE — applying fallback`
      );

      // 🟡 Fallback 1 — allow previously used tracks (keep artist uniqueness)
      const fallbackPool = pool.filter(t => {
        const rid =
          t.id ||
          t.trackId ||
          (t.artist && t.title ? `${t.artist}::${t.title}` : null);

        const pop = t.popularity ?? 50;

        return (
          rid &&
          !usedArtists.has(t.artist) &&
          pop >= 30
        );
      });

      if (!fallbackPool.length) {
        console.log(
          `🔴 [BUILDER] Slot ${slot.slotIndex}: FALLBACK FAILED — using full pool`
        );
      } else {
        console.log(
          `🟡 [BUILDER] Slot ${slot.slotIndex}: USING FALLBACK POOL`
        );
      }

      // 🔴 override filteredPool safely
      filteredPool.splice(0, filteredPool.length, ...(fallbackPool.length ? fallbackPool : pool));
    }

    // 🔵 NEW — Environment-aware pool selection (SAFE)
    let poolToUse = filteredPool;

    const env = journey.environment?.toLowerCase() ?? "";

    const envMatches = filteredPool.filter(t => {
      const primary = t.culturalEnvironment?.toLowerCase() ?? "";
      const secondary = t.culturalEnvironmentSecondary?.toLowerCase() ?? "";
      return (
        (primary && env.includes(primary)) ||
        (secondary && env.includes(secondary))
      );
    });

    const MIN_ENV_POOL_SIZE = 3;

    if (envMatches.length >= MIN_ENV_POOL_SIZE) {
      poolToUse = envMatches;
    }

    const winner = chooseWinner(poolToUse, journey, isLateStage, previousTrack);

    if (!winner) {
      console.log(`🟥 [BUILDER] Slot ${slot.slotIndex} winner=null (unexpected).`);
      continue;
    }

    const identifier =
      winner.id ||
      winner.trackId ||
      (winner.artist && winner.title ? `${winner.artist}::${winner.title}` : null);

    if (identifier) usedIds.add(identifier);
    usedArtists.add(winner.artist);

    try {
      const key = identifier;

      if (key) {
        const usage = JSON.parse(
          sessionStorage.getItem("dw_session_track_usage") || "{}"
        );

        usage[key] = (usage[key] || 0) + 1;

        sessionStorage.setItem(
          "dw_session_track_usage",
          JSON.stringify(usage)
        );
      }
    } catch (err) {}

    console.log(
      `✅ [BUILDER] Slot ${slot.slotIndex} WINNER:`,
      winner.title,
      " (id:", identifier, ")"
    );

    playlist.push(winner);
    previousTrack = winner;
  }

  console.log("🟦 [BUILDER] Final playlist length:", playlist.length);

  // 🔴 INSERT — TRACK HISTORY WRITE
  try {
    const history = JSON.parse(
      localStorage.getItem("dw_track_history") || "{}"
    );

    let currentIndex = Number(
      localStorage.getItem("dw_playlist_counter") || 0
    );

    currentIndex += 1;
    localStorage.setItem("dw_playlist_counter", String(currentIndex));

    for (const track of playlist) {
      const trackKey =
        track.id ||
        track.trackId ||
        (track.artist && track.title
          ? `${track.artist}::${track.title}`
          : null);

      if (!trackKey) continue;

      history[trackKey] = {
        lastUsedPlaylistIndex: currentIndex
      };
    }

    localStorage.setItem("dw_track_history", JSON.stringify(history));

  } catch (err) {
    console.warn("⚠️ Track history write failed", err);
  }

  console.log("TRACK HISTORY", localStorage.getItem("dw_track_history"));
  console.log("ARTIST HISTORY", localStorage.getItem("dw_artist_history"));
  console.log("PLAYLIST COUNTER", localStorage.getItem("dw_playlist_counter"));
  console.log("🟦 [BUILDER] Used IDs:", Array.from(usedIds));

// ------------------------------------------------
// 🌊 FINAL MICRO-SEQUENCING PASS (SAFE)
// ------------------------------------------------

function transitionScore(
  a: NormalizedTrack,
  b: NormalizedTrack
): number {
  let score = 0;

  // ------------------------------------------------
  // Texture continuity
  // ------------------------------------------------
  if (a.textureClass && b.textureClass) {
    if (a.textureClass === b.textureClass) score += 1;
    else score -= 0.5;
  }

  // ------------------------------------------------
  // Movement pulse continuity
  // ------------------------------------------------
  if (a.movementPulse && b.movementPulse) {
    if (a.movementPulse === b.movementPulse) score += 0.8;
    else score -= 0.3;
  }

  // ------------------------------------------------
  // Arc phase continuity
  // ------------------------------------------------
  const arcOrder = [
    "early",
    "rise",
    "lift",
    "peak",
    "late",
    "landing",
    "universal"
  ];

  if (a.arcPhase && b.arcPhase) {
    const ai = arcOrder.indexOf(a.arcPhase);
    const bi = arcOrder.indexOf(b.arcPhase);

    const diff = Math.abs(ai - bi);

    if (diff === 0) score += 0.7;
    else if (diff === 1) score += 0.4;
    else if (diff >= 3) score -= 1.2;
  }

  // ------------------------------------------------
  // Genre continuity
  // ------------------------------------------------
  if (a.primaryGenre && b.primaryGenre) {
    if (a.primaryGenre === b.primaryGenre) score += 0.5;
    else score -= 0.2;
  }

  // ------------------------------------------------
  // Energy smoothing
  // ------------------------------------------------
  const ea = a.energy ?? 0.5;
  const eb = b.energy ?? 0.5;

  const energyDiff = Math.abs(ea - eb);

  if (energyDiff < 0.12) score += 1;
  else if (energyDiff > 0.30) score -= 1.5;

  return score;
}

// ------------------------------------------------
// LOCAL SWAP OPTIMIZER
// ------------------------------------------------

for (let i = 0; i < playlist.length - 2; i++) {

  const a = playlist[i];
  const b = playlist[i + 1];
  const c = playlist[i + 2];

  const currentScore =
    transitionScore(a, b) +
    transitionScore(b, c);

  const swappedScore =
    transitionScore(a, c) +
    transitionScore(c, b);

  // 🔵 only swap if clearly better
  if (swappedScore > currentScore + 1.0) {

    console.log(
      "🌊 MICRO-SEQUENCER SWAP:",
      b.title,
      "<->",
      c.title
    );

    playlist[i + 1] = c;
    playlist[i + 2] = b;
  }
}




  return {
    playlist,
    slotPools,
    meta: { status: "ok", source: "spotify" }
  };
}

