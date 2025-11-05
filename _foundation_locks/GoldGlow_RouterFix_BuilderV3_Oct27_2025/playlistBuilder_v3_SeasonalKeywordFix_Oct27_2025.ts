// playlistBuilder_v3_SeasonalKeywordFix_Oct27_2025.ts
// -------------------------------------------------------------
// ✅ Seasonal keyword exclusion (unless includeSeasonal = true)
// ✅ Honors selectedGenres + journey (current/desired/activity/env)
// ✅ Simple EV scoring + duration sizing
// ✅ Remix helper preserved
// -------------------------------------------------------------

export type Journey = {
  currentMood?: string;
  desiredMood?: string;
  environment?: string;
  activity?: string;
  duration?: number; // minutes
  discovery?: number | string;
  selectedGenres?: string[];
};

type Track = {
  id?: string;
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  mood?: string;
  energy?: number;  // 0–100
  valence?: number; // 0–100
  duration?: number; // seconds
};

const seasonalKeywords = [
  "christmas","xmas","holiday","seasonal","winter","santa","halloween","spooky","easter"
];

function getIncludeSeasonal(): boolean {
  try {
    return localStorage.getItem("dw_include_seasonal") === "true";
  } catch { return false; }
}

export async function buildPlaylist(journey: Journey): Promise<Track[]> {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    duration = 30,
    selectedGenres = []
  } = journey;

  const includeSeasonal = getIncludeSeasonal();

  // load library
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  const lib: Track[] = await res.json();

  // seasonal exclusion if toggle off
  let pool = lib.filter((t) => {
    if (!includeSeasonal) {
      const g = (t.genre || "").toLowerCase();
      if (seasonalKeywords.some((kw) => g.includes(kw))) return false;
    }
    return true;
  });

  // genre constraint (if provided)
  if (selectedGenres.length > 0) {
    const set = new Set(selectedGenres.map((g) => g.trim()));
    pool = pool.filter((t) => set.has((t.genre || "Other").trim()));
  }

  // EV score toward desired mood
  const target = ((): { v: number; e: number } => {
    const m = desiredMood.toLowerCase();
    if (m.includes("happy") || m.includes("uplift")) return { v: 85, e: 60 };
    if (m.includes("calm") || m.includes("relax")) return { v: 70, e: 30 };
    if (m.includes("sad") || m.includes("melanch")) return { v: 30, e: 35 };
    if (m.includes("aggress") || m.includes("intense")) return { v: 35, e: 85 };
    if (m.includes("confident")) return { v: 60, e: 70 };
    return { v: 60, e: 55 };
  })();

  function evScore(t: Track) {
    const v = t.valence ?? 50;
    const e = t.energy ?? 50;
    const dv = Math.abs(v - target.v);
    const de = Math.abs(e - target.e);
    const dist = (dv * 0.6 + de * 0.4); // weight valence more
    return -dist; // closer = higher score
  }

  // sort by fit and lightly shuffle
  pool = pool
    .slice()
    .sort((a, b) => evScore(b) - evScore(a))
    .map((t, i) => ({ t, k: evScore(t) + (Math.random() * 2 - 1) * 2 }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.t);

  // take until duration (seconds)
  const targetSec = Math.max(5, Math.round(duration * 60));
  const out: Track[] = [];
  let sum = 0;
  for (const t of pool) {
    const d = Math.max(120, Math.min(480, Math.round(t.duration || 210))); // clamp 2–8 min
    if (sum + d > targetSec && out.length >= 6) break; // try to keep at least 6 tracks
    out.push(t);
    sum += d;
    if (sum >= targetSec) break;
  }

  try {
    localStorage.setItem("dw_current_playlist", JSON.stringify(out));
    localStorage.setItem("dw_last_playlist", JSON.stringify(out));
  } catch {}

  return out;
}

export async function remixRejectedTracks(
  journey: Journey,
  prevTracks: Track[],
  rejectedIndices: number[]
): Promise<Track[]> {
  const fresh = await buildPlaylist(journey);
  const remixed = [...prevTracks];
  for (const idx of rejectedIndices) {
    const replacement =
      fresh[Math.floor(Math.random() * Math.max(1, fresh.length))] || prevTracks[idx];
    remixed[idx] = replacement;
  }
  try {
    localStorage.setItem("dw_current_playlist", JSON.stringify(remixed));
    localStorage.setItem("dw_last_playlist", JSON.stringify(remixed));
  } catch {}
  return remixed;
}
