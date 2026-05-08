// ============================================================================
// 🧪 DeepWavz Backend Debug Route — /api/debug/enrich-track
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Test backend cultural enrichment WITHOUT touching playlist builder
//   • Accepts track metadata manually
//   • Runs backend enrichment engine
//   • Optionally runs frontend enrichment for comparison (commented out)
//   • Returns JSON diff + confidence
//
// Huber Protocol:
//   • New file
//   • Full-file return
//   • Zero interference with frontend engine
//   • Safe for student and manual testing
// ============================================================================

// Backend enrichment engine (pure JS import)
import { enrichTrackCulturally_backend } from "../enrichment/enrichTrackCulturally_backend.js";

// Optional frontend comparison (disabled by default)
// import { enrichTrackCulturally } from "../../src/Foundations/cultural/enrichTrackCulturally.js";

export async function debugEnrichmentRoute(req, res) {
  try {
    const {
      trackId,
      title,
      artist,
      genres,
      year,
      preview_url
    } = req.body || {};

    if (!trackId || !title || !artist) {
      return res.status(400).json({
        error: "Missing required fields: trackId, title, artist"
      });
    }

    // ------------------------------------------------------------
    // STEP 1 — Prepare input for backend engine
    // ------------------------------------------------------------
    const input = {
      trackId,
      title,
      artist,
      genres: genres || [],
      year: year || null
    };

    // ------------------------------------------------------------
    // STEP 2 — Run backend enrichment
    // ------------------------------------------------------------
    const backendResult = await enrichTrackCulturally_backend(input, {
      preview_url: preview_url || ""
    });

    // ------------------------------------------------------------
    // OPTIONAL: Run frontend enrichment for comparison
    // ------------------------------------------------------------
    let frontendProfile = null;

    // Uncomment if needed:
    // frontendProfile = await enrichTrackCulturally(input);

    const diff = {}; // placeholder hook

    // ------------------------------------------------------------
    // STEP 3 — Final JSON output
    // ------------------------------------------------------------
    return res.json({
      ok: true,
      received: input,
      previewUsed: !!preview_url,
      backend: backendResult.backendProfile,
      frontend: frontendProfile,
      confidence: backendResult.confidence,
      diff
    });

  } catch (err) {
    console.error("❌ DEBUG ENRICHMENT ERROR", err);

    return res.status(500).json({
      error: "Internal backend enrichment error",
      detail: err?.message || String(err)
    });
  }
}
