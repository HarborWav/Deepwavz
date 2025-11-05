// 🎧 playlistBuilder_active.ts — Unified FullSelect Merge Build (Oct30_2025)
// -----------------------------------------------------------------------------
// ✅ Reconnects genre + artist filters to Music Library selections
// ✅ Uses mood + activity + environment for contextual matching
// ✅ Fully compatible with PlaylistScreen_ReviewApprove_v3_UIRestore
// ✅ Includes fallback logic when no tracks match filters
// ✅ Case-insensitive matching across all categories
// -----------------------------------------------------------------------------

// 🪄 Load local library dynamically
async function loadLocalLibrary(): Promise<any[]> {
  try {
    const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`Failed to fetch library: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("❌ Error loading localMusicLibrary.json", err);
    return [];
  }
}

// -----------------------------------------------------------------------------
// 🎵 Main Playlist Builder
// -----------------------------------------------------------------------------
export async function buildPlaylist(journey?: Record<string, any>) {
  console.group("🎶 DeepWavz Playlist Builder — Unified FullSelect Merge Build (Oct30_2025)");

  // 🔹 Load journey + selections
  const j = journey || JSON.parse(localStorage.getItem("dw_current_journey") || "{}");
  const selectedGenres: string[] = JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");
  const selectedArtists: string[] = JSON.parse(localStorage.getItem("dw_library_selectedArtists") || "[]");
  const includeSeasonal = JSON.parse(localStorage.getItem("dw_library_includeSeasonal") || "false");

  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
  } = j;

  const library = await loadLocalLibrary();
  let pool = Array.isArray(library) ? [...library] : [];

  // ---------------------------------------------------------------------------
  // 🎚️ Seasonal Filter
  // ---------------------------------------------------------------------------
  const SEASONAL_KEYWORDS = ["christmas", "holiday", "halloween", "easter", "valentine", "xmas"];
  if (!includeSeasonal) {
    const before = pool.length;
    pool = pool.filter(
      (t) =>
        !SEASONAL_KEYWORDS.some((kw) =>
          (t.genre || "").toLowerCase().includes(kw)
        )
    );
    console.log(`🧹 Seasonal OFF → removed ${before - pool.length} tracks`);
  }

  // ---------------------------------------------------------------------------
  // 🎚️ Genre + Artist Filtering
  // ---------------------------------------------------------------------------
  if (selectedGenres.length > 0) {
    const genreSet = new Set(selectedGenres.map((g) => g.toLowerCase().trim()));
    const before = pool.length;
    pool = pool.filter((t) => genreSet.has((t.genre || "").toLowerCase().trim()));
    console.log(`🎵 Genre filter applied → ${before - pool.length} removed, ${pool.length} remain`);
  }

  if (selectedArtists.length > 0) {
    const artistSet = new Set(selectedArtists.map((a) => a.toLowerCase().trim()));
    const before = pool.length;
    pool = pool.filter((t) => artistSet.has((t.artist || "").toLowerCase().trim()));
    console.log(`🎤 Artist filter applied → ${before - pool.length} removed, ${pool.length} remain`);
  }

  // ---------------------------------------------------------------------------
  // 🎚️ Mood / Environment / Activity Filtering
  // ---------------------------------------------------------------------------
  const moodFiltered = pool.filter((track: any) => {
    const moodStr = (track.mood || "").toLowerCase();
    const envStr = (track.environment || "").toLowerCase();
    const actStr = (track.activity || "").toLowerCase();

    const moodMatch =
      moodStr.includes(currentMood.toLowerCase()) ||
      moodStr.includes(desiredMood.toLowerCase());
    const envMatch = envStr.includes(environment.toLowerCase()) || !track.environment;
    const actMatch = actStr.includes(activity.toLowerCase()) || !track.activity;

    return moodMatch && envMatch && actMatch;
  });

  const workingPool = moodFiltered.length > 0 ? moodFiltered : pool;
  if (moodFiltered.length === 0)
    console.warn("⚠️ No matching tracks by mood; using filtered library instead.");

  // ---------------------------------------------------------------------------
  // 🎯 Target Duration (~30min default)
  // ---------------------------------------------------------------------------
  const targetSec = duration * 60;
  const out: any[] = [];
  const used = new Set<string>();

  let sum = 0;
  for (const t of workingPool) {
    if (sum >= targetSec && out.length >= 6) break;
    const key = `${t.title}-${t.artist}`;
    if (used.has(key)) continue;
    used.add(key);
    out.push(t);
    sum += Math.max(120, Math.min(480, Math.round(t.duration || 210)));
  }

  // ---------------------------------------------------------------------------
  // 🧩 Validate file paths
  // ---------------------------------------------------------------------------
  const fallbackPath = "/audio/sample.mp3";
  out.forEach((t) => {
    const path = t.filePath || t.path || "";
    if (!(path.endsWith(".mp3") || path.endsWith(".m4a"))) {
      console.warn(`⚠️ Missing playable file for ${t.title} — using fallback`);
      (t as any).filePath = fallbackPath;
    } else {
      (t as any).filePath = path.startsWith("/") ? path : `/${path}`;
    }
  });

  // ---------------------------------------------------------------------------
  // 💾 Save Results
  // ---------------------------------------------------------------------------
  try {
    localStorage.setItem("dw_current_playlist", JSON.stringify(out));
    localStorage.setItem("dw_last_playlist", JSON.stringify(out));
  } catch (err) {
    console.error("❌ Failed to write playlist to localStorage", err);
  }

  // ---------------------------------------------------------------------------
  // 🧭 Diagnostics
  // ---------------------------------------------------------------------------
  console.group("🌊 DeepWavz Playlist Build Report");
  console.log("Genres:", [...new Set(out.map((t) => t.genre || "Unknown"))]);
  console.log("Artists:", [...new Set(out.map((t) => t.artist || "Unknown"))]);
  console.log("Count:", out.length, "TargetSec:", targetSec, "ActualSec:", sum);
  console.log("First 5 tracks:", out.slice(0, 5).map((t) => t.title));
  console.groupEnd();

  console.groupEnd();
  return out;
}

// -----------------------------------------------------------------------------
// 🔁 Remix Replacement Function
// -----------------------------------------------------------------------------
export async function remixRejectedTracks(
  journey: Record<string, any>,
  prevTracks: any[],
  rejectedIndices: number[]
) {
  console.group("🔁 Remix Cycle — FullSelect Merge Build");
  try {
    const fresh = await buildPlaylist(journey);
    const remixed = [...prevTracks];
    rejectedIndices.forEach((i) => {
      const replacement = fresh[Math.floor(Math.random() * fresh.length)];
      if (replacement) remixed[i] = replacement;
    });
    console.log("✅ Remixed Playlist:", remixed.map((t) => t.title));
    return remixed;
  } catch (err) {
    console.error("❌ Remix failed:", err);
    return prevTracks;
  } finally {
    console.groupEnd();
  }
}
