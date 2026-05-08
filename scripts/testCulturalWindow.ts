/* ============================================================================
 * 🧪 Cultural Window Integration Test (Standalone)
 * ============================================================================
 * REAL Spotify candidates → Cultural Window → trackIntelStore
 * No playlist builder, no Brain, no UI
 * Safe to delete after test
 * ========================================================================== */

import "dotenv/config";

// ---------------------------------------------------------------------------
// HARBOR ENGINE (Spotify candidates) — FOUNDATIONS
// ---------------------------------------------------------------------------
import { getSpotifyCandidates } from "@/Foundations/playlistBuilder_spotify_HarborEngine";

// ---------------------------------------------------------------------------
// JOURNEY FRAME — FOUNDATIONS
// ---------------------------------------------------------------------------
import { resolveJourneyFrame } from "@/Foundations/journeyFrameResolver";

// ---------------------------------------------------------------------------
// CULTURAL WINDOW — FOUNDATIONS
// ---------------------------------------------------------------------------
import { enrichCandidatesCulturally } from "@/Foundations/culturalWindow/enrichTrackCulturally";

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------
import type { Journey } from "@/types/Journey";

async function runCulturalWindowTest() {
  console.log("\n🧪 ================================");
  console.log("🧪 CULTURAL WINDOW TEST — START");
  console.log("🧪 ================================\n");

  // -------------------------------------------------------------------------
  // 1️⃣ Minimal REAL journey (no UI)
  // -------------------------------------------------------------------------
  const journey: Journey = {
    currentMood: "Blue Echoes",
    desiredMood: "Full Sail",
    durationMinutes: 60,
    discovery: 0.3,
    slope: "up",
    cognitiveLoad: "low",
    tempoPolicy: "loose",
    steps: 5,
  } as any;

  const frame = resolveJourneyFrame(journey);

  console.log("🧭 FRAME RESOLVED (test)", frame);

  // -------------------------------------------------------------------------
  // 2️⃣ Fetch REAL Spotify candidates (Harbor Engine)
  // -------------------------------------------------------------------------
  const rawCandidates = await getSpotifyCandidates({
    journey,
    frame,
  } as any);

  console.log("🎧 HARBOR ENGINE RETURNED", {
    candidateCount: rawCandidates.length,
    sample: rawCandidates.slice(0, 3),
  });

  if (!Array.isArray(rawCandidates) || rawCandidates.length === 0) {
    console.error("❌ No Spotify candidates returned — aborting test");
    return;
  }

  // -------------------------------------------------------------------------
  // 3️⃣ Cultural Window — REAL enrichment
  // -------------------------------------------------------------------------
  console.log("\n🪟 CULTURAL WINDOW — INVOKING");

  const enrichedCandidates = await enrichCandidatesCulturally(
    rawCandidates,
    frame
  );

  // -------------------------------------------------------------------------
  // 4️⃣ Validate results
  // -------------------------------------------------------------------------
  console.log("\n🪟 CULTURAL WINDOW — RESULTS");
  console.log({
    inputCount: rawCandidates.length,
    outputCount: enrichedCandidates.length,
  });

  console.log("\n🧠 ENRICHED SAMPLE (first 3):");
  enrichedCandidates.slice(0, 3).forEach((t, idx) => {
    console.log(`\n#${idx + 1}`, {
      id: t.id,
      title: t.title,
      artist: t.artist,
      culturalIntel: {
        moodIntent: (t as any).moodIntent,
        journeyRole: (t as any).journeyRole,
        vibe: (t as any).vibe,
      },
    });
  });

  console.log("\n🧪 ================================");
  console.log("🧪 CULTURAL WINDOW TEST — END");
  console.log("🧪 ================================\n");
}

// ---------------------------------------------------------------------------
// Run once (with deep diagnostic catch)
// ---------------------------------------------------------------------------
(async () => {
  try {
    await runCulturalWindowTest();
    console.log("✅ Test completed");
    process.exit(0);
  } catch (err) {
    console.error("\n❌ CULTURAL WINDOW TEST CRASHED");

    if (err instanceof Error) {
      console.error(err.stack);
    } else {
      console.error("Thrown value:", err);
      console.error("Type:", typeof err);
      console.error(
        "Keys:",
        err && typeof err === "object" ? Object.keys(err) : null
      );
    }

    process.exit(1);
  }
})();
