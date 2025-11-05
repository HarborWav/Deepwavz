// 🎧 aiPlaylistBuilder_v1.1.ts — Transcript-Aware Playlist Engine
// -------------------------------------------------------------
// ✅ Reads both dw_current_journey + dw_last_transcript
// ✅ Uses natural-language context (moods, tone, setting)
// ✅ AI-ready structure to pass to future LLM-based logic
// ✅ Safe for GoldContinue foundation (no breakage)
// -------------------------------------------------------------

export async function aiBuildPlaylist() {
  console.group("🎶 AI Playlist Builder v1.1 — Transcript-Aware Mode");

  // 🧠 Load structured journey
  const journey = JSON.parse(localStorage.getItem("dw_current_journey") || "{}");
  const transcript = localStorage.getItem("dw_last_transcript") || "";

  console.log("📜 Full Transcript:", transcript);
  console.log("🧩 Structured Journey:", journey);

  // --------------------------
  // 🪄 INTERPRETATION LAYER
  // --------------------------
  const {
    currentMood = "Neutral / Everyday",
    desiredMood = "Calm / Relaxed",
    environment = "Home",
    activity = "Relaxing",
    duration = 20,
  } = journey;

  // If transcript exists, we can later send it to AI model.
  // For now, simulate semantic interpretation:
  const intentSummary = summarizeIntent(transcript, {
    currentMood,
    desiredMood,
    environment,
    activity,
  });

  console.log("💬 Intent Summary:", intentSummary);

  // --------------------------
  // 🎵 MOCK PLAYLIST BUILDING
  // --------------------------
  // This is where the AI (or a future semantic embedding) would fetch matching songs.
  // For now, we create a placeholder playlist list so the rest of the app continues safely.
  const mockPlaylist = buildMockPlaylist(intentSummary, duration);

  // 💾 Save playlist for PlaylistScreen_ReviewApprove_v1
  localStorage.setItem("dw_generated_playlist", JSON.stringify(mockPlaylist));

  console.log("✅ Playlist generated:", mockPlaylist);
  console.groupEnd();

  return mockPlaylist;
}

// -------------------------------------------------------------
// 🔍 summarizeIntent — lightweight semantic reasoning
// -------------------------------------------------------------
function summarizeIntent(transcript: string, context: Record<string, string>) {
  if (!transcript) {
    return `Transition from ${context.currentMood} to ${context.desiredMood} while ${context.activity.toLowerCase()} in ${context.environment}.`;
  }

  let summary = transcript
    .replace(/\bsonora\b/gi, "")
    .replace(/\bdeepwavz\b/gi, "")
    .trim();

  if (summary.length < 20) {
    summary += ` — transitioning from ${context.currentMood} to ${context.desiredMood}.`;
  }

  return summary;
}

// -------------------------------------------------------------
// 🎼 buildMockPlaylist — placeholder for AI-curated tracks
// -------------------------------------------------------------
function buildMockPlaylist(intentSummary: string, duration: number) {
  const templates = [
    {
      title: "Awakening Waves",
      artist: "Aurora Drift",
      mood: "Energetic / Uplifting",
    },
    {
      title: "Gentle Horizons",
      artist: "Echo River",
      mood: "Calm / Relaxed",
    },
    {
      title: "Midnight Motion",
      artist: "Vibe Runner",
      mood: "Focused / Flow",
    },
    {
      title: "Serene Pulse",
      artist: "Zenith Sound",
      mood: "Romantic / Warm",
    },
    {
      title: "Momentum Rising",
      artist: "Pulse Pilot",
      mood: "Motivated / Confident",
    },
  ];

  // Simulate approximate playlist length
  const songsPerHalfHour = 8;
  const numTracks = Math.max(3, Math.round((duration / 30) * songsPerHalfHour));

  // Simple mock: pick random songs based on duration
  const playlist = Array.from({ length: numTracks }, (_, i) => {
    const pick = templates[i % templates.length];
    return {
      id: `track-${i + 1}`,
      title: pick.title,
      artist: pick.artist,
      mood: pick.mood,
      summaryContext: intentSummary,
    };
  });

  return playlist;
}
