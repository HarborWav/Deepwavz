// 🎧 playlistBuilder_v3d_GenreMapFix_Oct30_2025.ts
// ✅ Protocol-Stable Build — Oct 30 2025
// ✅ Fixes “0 remain” bug by using fuzzy genre comparison and fallback pooling
// ✅ Keeps duration targeting, seasonal toggle, and diagnostics

// 🪄 Load local library dynamically from /public
async function loadLocalLibrary(): Promise<any[]> {
  try {
    const res = await fetch("/localMusicLibrary.json");
    if (!res.ok) throw new Error(`Failed to fetch library: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("❌ Error loading localMusicLibrary.json", err);
    return [];
  }
}

// ---------------------------------------------------------------
// 🎵 Main Playlist Builder
// ---------------------------------------------------------------
export async function buildPlaylist(journey: Record<string, any>) {
  const localLibrary = await loadLocalLibrary();

  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    sourceMode = "local",
    selectedGenres = [],
    selectedArtists = [],
    includeSeasonal = false,
  } = journey;

  // Normalize discovery into 0–100
  let discoveryValue = 50;
  if (typeof discovery === "number") discoveryValue = discovery;
  else if (typeof discovery === "string") {
    discoveryValue = discovery.toLowerCase().includes("surprise") ? 80 : 20;
  }

  let pool = Array.isArray(localLibrary) ? [...localLibrary] : [];

  // ---------------------------------------------------------------
  // 🎚️ Seasonal & Genre / Artist Filtering
  // ---------------------------------------------------------------
  const SEASONAL_KEYWORDS = [
    "christmas",
    "holiday",
    "halloween",
    "easter",
    "xmas",
    "valentine",
  ];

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

  // ✅ Normalize genre string for fuzzy compare
  const normalize = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^\w\s/]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  // ✅ Fuzzy Genre Filter (partial + token match)
  if (selectedGenres.length > 0) {
    const genreTokens = selectedGenres.map((g) => normalize(g));
    const before = pool.length;
    pool = pool.filter((t) => {
      const g = normalize(t.genre || "");
      return genreTokens.some(
        (sel) =>
          g === sel ||
          g.includes(sel) ||
          sel.includes(g) ||
          sel.split(" ").some((tok) => g.includes(tok))
      );
    });
    console.log(
      `🎵 Genre filter applied → ${before - pool.length} removed, ${pool.length} remain`
    );
  }

  // ✅ Fuzzy Artist Filter
  if (selectedArtists.length > 0) {
    const artistTokens = selectedArtists.map((a) => normalize(a));
    const before = pool.length;
    pool = pool.filter((t) => {
      const a = normalize(t.artist || "");
      return artistTokens.some(
        (sel) =>
          a === sel ||
          a.includes(sel) ||
          sel.includes(a) ||
          sel.split(" ").some((tok) => a.includes(tok))
      );
    });
    console.log(
      `🎤 Artist filter applied → ${before - pool.length} removed, ${pool.length} remain`
    );
  }

  // ---------------------------------------------------------------
  // 🎚️ Mood / Environment / Activity Filtering
  // ---------------------------------------------------------------
  const lib = pool;
  const moodFiltered = lib.filter((track: any) => {
    const moodMatch =
      track.mood &&
      (track.mood.toLowerCase().includes(currentMood.toLowerCase()) ||
        track.mood.toLowerCase().includes(desiredMood.toLowerCase()));
    const envMatch = track.environment
      ? track.environment.toLowerCase().includes(environment.toLowerCase())
      : true;
    const actMatch = track.activity
      ? track.activity.toLowerCase().includes(activity.toLowerCase())
      : true;
    return moodMatch && envMatch && actMatch;
  });

  const workingPool =
    moodFiltered.length > 0
      ? moodFiltered
      : pool.length > 0
      ? pool
      : localLibrary;

  if (moodFiltered.length === 0)
    console.warn(
      "⚠️ No matching tracks by mood; using filtered or full library instead."
    );

  // ---------------------------------------------------------------
  // 🎯 Duration Targeting
  // ---------------------------------------------------------------
  const targetSec = duration * 60;
  const out: any[] = [];
  const used = new Set<string>();
  const pushUnique = (t: any) => {
    const key = (t.title || "") + "—" + (t.artist || "");
    if (used.has(key)) return false;
    out.push(t);
    used.add(key);
    return true;
  };

  let sum = 0;
  for (const t of workingPool) {
    if (sum >= targetSec && out.length >= 6) break;
    if (!pushUnique(t)) continue;
    const d = Math.max(120, Math.min(480, Math.round(t.duration || 210)));
    sum += d;
  }

  // ---------------------------------------------------------------
  // 🎵 Ensure playable audio paths
  // ---------------------------------------------------------------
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

  // ---------------------------------------------------------------
  // 💾 Save Playlist
  // ---------------------------------------------------------------
  try {
    localStorage.setItem("dw_current_playlist", JSON.stringify(out));
    localStorage.setItem("dw_last_playlist", JSON.stringify(out));
  } catch (err) {
    console.error("❌ Failed to write playlist to localStorage", err);
  }

  // ---------------------------------------------------------------
  // 🧭 Diagnostics
  // ---------------------------------------------------------------
  console.group("🌊 DeepWavz GenreMapFix Build v3d");
  console.log("Selected Genres:", selectedGenres);
  console.log("Genres in Pool:", [
    ...new Set(workingPool.map((t) => t.genre || "Unknown")),
  ]);
  console.log("Artists in Pool:", [
    ...new Set(workingPool.map((t) => t.artist || "Unknown")),
  ]);
  console.log("Count:", out.length, "TargetSec:", targetSec, "ActualSec:", sum);
  console.log("First 5 tracks:", out.slice(0, 5).map((t) => t.title));
  console.groupEnd();

  return out;
}
