// ============================================================================
// 🪟 DeepWavz Cultural Window — Batch Track Enrichment
// ----------------------------------------------------------------------------
// Purpose:
//   • Take raw tracks
//   • Annotate Artist Boat House FIRST (authoritative metadata)
//   • Enrich each track with cultural meaning
//   • Attach cultural profile directly to the track
//   • NO ordering
//   • NO persistence
//   • NO Brain logic
//
// Huber Protocol:
//   • Full-file return
//   • Block-replace safe
//   • Diagnostic-first
// ============================================================================

import {
  enrichTrackCulturally,
  type CulturalProfile,
} from "./enrichTrackCulturally.ts";

import {
  annotateTrackWithArtistBoatHouse,
} from "@/Foundations/artist/artistBoatHouse";

// 🆕 REQUIRED FIX — bring EmotionArcOrder into scope for cultural fallback safety
import { EmotionArcOrder } from "@/Foundations/emotion/emotionCanon";

// 🆕 REQUIRED FIX — safe fallback generator (minimal, stable, non-interfering)
function getFallbackCulturalProfile(): CulturalProfile {
  return {
    moodTags: ["Still Waters - F1"],
    emotionalRole: "neutral",
    progressionDirection: "steady",
    energyVolatility: "smooth",
    journeyStageAffinity: "mid",
    cognitiveLoad: "medium",
    primaryGenre: null,
    entrainmentSafe: true,
    rhythmicContinuity: true,
    abruptEnergyChanges: false,
    discovery: false,
    contextCompatibility: {
      walkingSafe: true,
      meditationSafe: false,
      kidsSafe: true,
      eventSafe: true,
    },
  };
}

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

export type CulturallyEnrichedTrack<T extends object = any> = T & {
  culturalProfile?: CulturalProfile;
};

// -----------------------------------------------------------------------------
// Batch enrichment
// -----------------------------------------------------------------------------

export async function enrichCandidatesCulturally<
  T extends {
    id: string;
    title: string;
    artist: string;

    // ✅ AUTHORITATIVE ARTIST IDENTITY (ADDITIVE — REQUIRED)
    artistId?: string;
    artists?: {
      id: string;
      name: string;
      uri?: string;
    }[];

    genres?: string[];
    year?: number;
  }
>(tracks: T[]): Promise<CulturallyEnrichedTrack<T>[]> {
  const enriched: CulturallyEnrichedTrack<T>[] = [];

  for (const track of tracks) {
    try {
      // ---------------------------------------------------------------------
      // STEP 1 — Artist Boat House Annotation (AUTHORITATIVE)
      // ---------------------------------------------------------------------
      // IMPORTANT:
      // • This stamps dw_primaryGenre, dw_secondaryGenres, dw_artistKey
      // • Uses normalized artist matching (fixed previously)
      // • NO guessing, NO AI
      // ---------------------------------------------------------------------
      const annotatedTrack = annotateTrackWithArtistBoatHouse(track);

      // ---------------------------------------------------------------------
      // STEP 2 — Cultural Enrichment
      // ---------------------------------------------------------------------
      const culturalProfile = await enrichTrackCulturally({
        trackId: annotatedTrack.id,
        title: annotatedTrack.title,
        artist: annotatedTrack.artist,
        genres: annotatedTrack.genres,
        year: annotatedTrack.year,
        ...(annotatedTrack as any),
      });

      enriched.push({
        ...annotatedTrack,
        primaryGenre: (culturalProfile as any)?.primaryGenre,
        culturalProfile,
      });
    } catch (err) {
      console.warn(
        "⚠️ Cultural enrichment failed — dropping track (no fallback used)",
        {
          trackId: track.id,
          title: track.title,
          artist: track.artist,
          err,
        }
      );

      // ❌ NO FALLBACK
      // ✔ Track is skipped entirely
      continue;
    }
  }

  return enriched;
}

// ============================================================================
// 🧭 FOOTER
// ----------------------------------------------------------------------------

// This file is the ONLY place where Artist Boat House annotation is guaranteed
// to occur before Cultural AI evaluation.
// Ordering here is intentional and foundational.
// ============================================================================
