// 🎧 playlistBuilder_active.ts — AI + Remix Hybrid Builder (Oct30_2025)
// -----------------------------------------------------------------------------
// ✅ Transcript-aware: uses dw_current_journey + dw_last_transcript
// ✅ Generates contextual playlists based on mood / environment
// ✅ Fully compatible with PlaylistScreen_ReviewApprove_v1
// ✅ Includes safe non-breaking remixRejectedTracks()
// -----------------------------------------------------------------------------

export async function buildPlaylist() {
  console.group("🎶 AI Playlist Builder v1.1 — Transcript-Aware Mode");

  // 🧠 Load structured journey and transcript context
  const journey = JSON.parse(localStorage.getItem("dw_current_journey") || "{}");
  const transcript = localStorage.getItem("dw_last_transcript") || "";

  console.log("📜 Full Transcript:", transcript);
  console.log("🧩 Structured Journey:", journey);

  // ---------------------------------------------------------------------------
  // 🪄 INTERPRETATION LAYER — (future LLM / AI logic hook)
  // For now, we simulate a contextual response using journey + transcript data
  // ---------------------------------------------------------------------------

  const currentMood = journey.currentMood || "Neutral";
  const desiredMood = journey.desiredMood || "Calm";
  const environment = journey.environment || "Home";
  const activity = journey.activity || "Relaxing";

  // Derive a few keywords from transcript for later weighting
  const transcriptKeywords = transcript
    .split(/\s+/)
    .filter((w) => w.length > 4)
    .slice(0, 6)
    .map((w) => w.toLowerCase());

  console.log("🔍 Transcript keywords:", transcriptKeywords);

  // ---------------------------------------------------------------------------
  // 🗂️ Load local library and perform rough matching
  // ---------------------------------------------------------------------------
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  const library = await res.json();

  const matches = library.filter((track: any) => {
    const moodMatch =
      track.mood &&
      (track.mood.journey?.toLowerCase().includes(currentMood.toLowerCase()) ||
        track.mood.journey?.toLowerCase().includes(desiredMood.toLowerCase()));
    const envMatch =
      track.genre?.toLowerCase().includes(environment.toLowerCase()) ||
      track.album?.toLowerCase().includes(environment.toLowerCase());
    const actMatch =
      track.title?.toLowerCase().includes(activity.toLowerCase()) ||
      track.genre?.toLowerCase().includes(activity.toLowerCase());

    const transcriptMatch = transcriptKeywords.some((k) =>
      (track.title + track.artist + track.genre).toLowerCase().includes(k)
    );

    return moodMatch || envMatch || actMatch || transcriptMatch;
  });

  // Fallback if nothing matches
  const selected = matches.length > 0 ? matches : library.slice(0, 10);

  // Simplify payload
  const playlist = selected.slice(0, 15).map((t: any) => ({
    title: t.title,
    artist: t.artist,
    genre: t.genre,
    mood: t.mood?.journey || desiredMood,
    duration: t.duration,
  }));

  console.log("✅ Generated Playlist:", playlist);
  console.groupEnd();

  // Save for playback
  localStorage.setItem("dw_current_playlist", JSON.stringify(playlist));
  return playlist;
}

// 🔁 remixRejectedTracks — Non-Breaking Safe Version (Oct30_2025)
// ---------------------------------------------------------------------------
export async function remixRejectedTracks(
  journey: Record<string, any>,
  prevTracks: any[],
  rejectedIndices: number[]
) {
  console.group("🔁 Remix Cycle — Active Builder v1.0");
  console.log("Rejected indices:", rejectedIndices);
  try {
    // 🪄 Generate a fresh pool using the same builder logic
    const fresh = await buildPlaylist(journey);
    console.log("🎶 Fresh pool size:", fresh.length);

    // Copy the old list so we don’t mutate state
    const remixed = [...prevTracks];

    // Replace each rejected index with a random new track
    rejectedIndices.forEach((i) => {
      const replacement = fresh[Math.floor(Math.random() * fresh.length)];
      if (replacement) remixed[i] = replacement;
    });

    console.log("✅ Remixed playlist:", remixed.map((t) => t.title));
    return remixed;
  } catch (err) {
    console.error("❌ Remix failed:", err);
    return prevTracks;
  } finally {
    console.groupEnd();
  }
}
