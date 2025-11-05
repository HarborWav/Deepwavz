// 🎧 playlistBuilder_v3d_FullSelectMerge_FuzzyGenre_Oct30_2025.ts
// ✅ Protocol-Stable Build — Oct 30, 2025
// ✅ Fuzzy genre matching (case-insensitive partial includes)
// ✅ Loads library dynamically from /public/localMusicLibrary.json
// ✅ Retains all prior logic for selection, filtering, and fallback audio paths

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

  // Normalize discovery into 0–100 range
  let discoveryValue = 50;
  if (typeof discovery === "number") discoveryValue = discovery;
  else if (typeof discovery === "string") {
    if (discovery.toLowerCase().includes("surprise")) discoveryValue = 80;
    else discoveryValue = 20;
  }

  // ---------------------------------------------------------------
  // 🎚️ Library Filtering Logic
  // ---------------------------------------------------------------
  let lib = Array.isArray(localLibrary) ? localLibrary : [];

  // 🌿 Seasonal filter
  if (!includeSeasonal) {
    const before = lib.length;
    lib = lib.filter((t) => !/holiday|christmas|easter|halloween/i.test(t.genre));
    console.log(`🧹 Seasonal OFF → removed ${before - lib.length} tracks`);
  }

  // 🎵 Genre filter (fuzzy, case-insensitive)
  const afterGenre = selectedGenres?.length
    ? lib.filter((t) =>
        selectedGenres.some((g) =>
          t.genre?.toLowerCase().includes(g.toLowerCase())
        )
      )
    : lib;

  console.log("🎵 Checking sample genres:", lib.slice(0, 5).map((t) => t.genre));
  console.log(
    `🎵 Genre filter applied → ${lib.length - afterGenre.length} removed, ${afterGenre.length} remain`
  );

  // 🎤 Artist filter
  const afterArtist = selectedArtists?.length
    ? afterGenre.filter((t) =>
        selectedArtists.some((a) =>
          t.artist?.toLowerCase().includes(a.toLowerCase())
        )
      )
    : afterGenre;
  console.log(
    `🎤 Artist filter applied → ${afterGenre.length - afterArtist.length} removed, ${afterArtist.length} remain`
  );

  // 🎧 Mood / Environment / Activity matching
  const pool = afterArtist.filter((track: any) => {
    const moodMatch =
      track.mood?.toLowerCase().includes(currentMood.toLowerCase()) ||
      track.mood?.toLowerCase().includes(desiredMood.toLowerCase());
    const envMatch = track.environment
      ? track.environment.toLowerCase().includes(environment.toLowerCase())
      : true;
    const actMatch = track.activity
      ? track.activity.toLowerCase().includes(activity.toLowerCase())
      : true;
    return moodMatch && envMatch && actMatch;
  });

  if (pool.length === 0) {
    console.warn("⚠️ No matching tracks by mood; using filtered library instead.");
  }
  const workingPool = pool.length > 0 ? pool : afterArtist;

  // ---------------------------------------------------------------
  // 🎯 Target Duration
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
  console.group("🌊 DeepWavz FullSelect Merge Build");
  console.log("Genres:", [...new Set(out.map((t) => t.genre || "Unknown"))]);
  console.log("Artists:", [...new Set(out.map((t) => t.artist || "Unknown"))]);
  console.log("Count:", out.length, "TargetSec:", targetSec, "ActualSec:", sum);
  console.log("First 5 tracks:", out.slice(0, 5).map((t) => t.title));
  console.groupEnd();

  return out;
}
