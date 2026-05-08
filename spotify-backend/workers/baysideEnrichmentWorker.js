// ============================================================================
// 🏖️ Bayside Enrichment Worker (v1.1 – Backend Only)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Batch-enrich all tracks stored inside BaysideStoreBackend
//   • Calls backend enrichment engine (slow, deep)
//   • Writes backendProfile + backendConfidence back into store
//   • SAFE: Does NOT modify frontend store or playlist builder
//
// Huber Protocol:
//   • New file creation
//   • Full-file return
//   • Selective, additive-only edits
//   • Standalone, no rewrites to other modules
//   • Called manually by debug route
// ============================================================================

console.log("🧭 [BAYSIDE WORKER] Loaded from:", import.meta.url);

import { BaysideBackend } from "../bayside/BaysideStore_backend.js";
import { enrichTrackCulturally_backend } from "../enrichment/enrichTrackCulturally_backend.js";

const CURRENT_BACKEND_VERSION = 101;

// -----------------------------------------------------------------------------
// 🧠 Batch Runner
// -----------------------------------------------------------------------------
export async function runBaysideEnrichmentBatch() {
  const allTracks = BaysideBackend.all();
  const total = allTracks.length;

  console.log(`🏖️ [BAYSIDE BATCH] Starting batch enrichment for ${total} tracks…`);

  let updated = 0;
  let failures = 0;

  for (const track of allTracks) {
    // TEMP: force re-enrichment of all tracks
    if (false && track.backendProfile && track.backendVersion >= CURRENT_BACKEND_VERSION) {
      continue;
    }

    try {
      // -----------------------------------------------
      // Input shaping with optional existing frontend profile
      // -----------------------------------------------
      const input = {
        trackId: track.trackId,
        title: track.title,
        artist: track.artist,
        genres: track.genres || [],
        year: track.year || null,
        frontendProfile: track.culturalProfile || null
      };

      // -----------------------------------------------
      // Resolve preview URL variants
      // -----------------------------------------------
      const previewUrl =
        track.preview_url ||
        track.previewUrl ||
        track.preview ||
        "";

      // -----------------------------------------------
      // DISABLED — external metadata fetch
      // -----------------------------------------------
      const externalMetadata = null;

      // -----------------------------------------------
      // Run backend cultural enrichment (in-house only)
      // -----------------------------------------------
      const result = await enrichTrackCulturally_backend(input, {
        preview_url: previewUrl,

        // callback preserved for compatibility, always null
        resolveExternalMetadata: async () => null
      });

      // -----------------------------------------------
      // Merge backend into existing store record
      // -----------------------------------------------
      BaysideBackend.updateBackendProfile(track.trackId, {
        backendProfile: result.backendProfile,
        backendConfidence: result.confidence,
        backendVersion: CURRENT_BACKEND_VERSION,
        backendSeenAt: Date.now()
      });

      // Ensure record persists preview_url and backend enrichment
      BaysideBackend.upsert({
        ...track,
        preview_url: previewUrl,
        backendProfile: result.backendProfile,
        backendConfidence: result.confidence,
        backendVersion: CURRENT_BACKEND_VERSION,
        backendSeenAt: Date.now()
      });

      updated++;

    } catch (err) {
      console.warn("⚠️ [BAYSIDE BATCH] Enrichment failed for:", track.trackId, err);
      failures++;
    }
  }

  console.log("🏖️ [BAYSIDE BATCH] Completed batch enrichment:");
  console.log("   • Updated:", updated);
  console.log("   • Failed:", failures);

  return {
    ok: true,
    total,
    updated,
    failures,
    finishedAt: Date.now()
  };
}
