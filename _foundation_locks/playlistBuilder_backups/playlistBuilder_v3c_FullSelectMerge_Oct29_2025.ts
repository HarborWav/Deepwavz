// playlistBuilder_v3c_FullSelectMerge_Oct29_2025.ts
// -------------------------------------------------------------
// ✅ Merges user selections from library UI:
//    - genres (legacy key + unified) + artists + decades + tracks + bias
// ✅ Reads desired/current mood via moodReference (EV targeting)
// ✅ Honors seasonal toggle & spoken exclusions
// ✅ Unique picks + duration sizing, prioritizes "must include" tracks
// ✅ Saves to dw_current_playlist / dw_last_playlist
// -------------------------------------------------------------
import { moodReference, getMoodProfile } from "@/Foundations/moodReference";

export type Journey = {
  currentMood?: string;
  desiredMood?: string;
  environment?: string;
  activity?: string;
  duration?: number; // minutes
  discovery?: number | string;
  selectedGenres?: string[]; // optional override (e.g., Playlist screen)
};

type Track = {
  id?: string;
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  year?: number;
  mood?: string | { [k: string]: any };
  energy?: number;  // 0–100
  valence?: number; // 0–100
  duration?: number; // seconds
  playCount?: number;
  rating?: number;
};

const seasonalKeywords = [
  "christmas","xmas","holiday","seasonal","winter","santa","halloween","spooky","easter"
];
const excludedGenres = ["spoken", "audiobook", "podcast", "story"];

function getIncludeSeasonal(): boolean {
  try {
    return localStorage.getItem("dw_include_seasonal") === "true";
  } catch { return false; }
}

function readUnifiedSelections(): {
  genres?: string[];
  artists?: string[];
  decades?: string[];
  tracks?: string[];
  bias?: "" | "Artist" | "Decade" | "Top Rated" | "Most Played" | "Recent";
} {
  try {
    return JSON.parse(localStorage.getItem("dw_library_userSelections") || "{}");
  } catch {
    return {};
  }
}

function readLegacyGenres(): string[] {
  try {
    return JSON.parse(localStorage.getItem("dw_library_selectedGenres") || "[]");
  } catch {
    return [];
  }
}

export async function buildPlaylist(journey: Journey): Promise<Track[]> {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    duration = 30,
    selectedGenres = []
  } = journey;

  const includeSeasonal = getIncludeSeasonal();
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  let pool: Track[] = await res.json();

  // seasonal + excluded genre filtering
  pool = pool.filter((t) => {
    const g = (t.genre || "").toLowerCase();
    const title = (t.title || "").toLowerCase();
    if (!includeSeasonal && seasonalKeywords.some((kw) => g.includes(kw) || title.includes(kw))) return false;
    if (excludedGenres.some((kw) => g.includes(kw))) return false;
    return true;
  });

  // ---------- Unified selections merge ----------
  const unified = readUnifiedSelections();
  const legacyGenres = readLegacyGenres();

  // Final genre set preference: explicit journey.selectedGenres → unified.genres → legacy
  const libGenres = selectedGenres.length
    ? selectedGenres
    : (unified.genres && unified.genres.length ? unified.genres : legacyGenres);

  const libArtists = unified.artists || [];
  const libDecades = unified.decades || [];
  const libTracks = unified.tracks || [];
  const libBias = unified.bias || "";

  // Genre filter (optional, allow empty to not restrict)
  if (libGenres.length > 0) {
    const set = new Set(libGenres.map((g) => (g || "").trim()));
    pool = pool.filter((t) => set.has((t.genre || "Other").trim()));
  }

  // Artist filter (optional)
  if (libArtists.length > 0) {
    const set = new Set(libArtists.map((a) => (a || "").trim()));
    pool = pool.filter((t) => set.has((t.artist || "").trim()));
  }

  // Decade filter (optional)
  if (libDecades.length > 0) {
    const set = new Set(libDecades);
    pool = pool.filter((t) => {
      const year = t.year || 0;
      const decade = year > 1900 ? Math.floor(year / 10) * 10 + "s" : "";
      return set.has(decade);
    });
  }

  // Track “must include” (optional; ensure these get priority)
  const mustIncludeTitles = new Set(libTracks);
  const mustInclude: Track[] = [];
  if (mustIncludeTitles.size > 0) {
    const hit = pool.filter((t) => mustIncludeTitles.has(t.title));
    mustInclude.push(...hit);
  }

  // ---------- Target (desired mood) ----------
  const target = ((): { v: number; e: number } => {
    const moodProfile = getMoodProfile(desiredMood);
    if (moodProfile) return { v: moodProfile.valence, e: moodProfile.energy };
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
    let dist = (dv * 0.6 + de * 0.4);
    let bonus = 0;
    const tm = (typeof t.mood === "string" ? t.mood : t.mood?.journey) || "";
    if (tm && desiredMood) {
      const dm = desiredMood.toLowerCase();
      if (tm.toLowerCase().includes(dm) || dm.includes(tm.toLowerCase())) bonus += 10;
    }
    // Soft biasing (does not override EV)
    if (libBias === "Top Rated") bonus += (t.rating ?? 0) * 0.05;
    if (libBias === "Most Played") bonus += (t.playCount ?? 0) * 0.03;
    if (libBias === "Recent") bonus += (t.year ?? 0) >= 2018 ? 2 : 0;
    if (libBias === "Artist" && t.artist && libArtists.includes(t.artist)) bonus += 2;
    if (libBias === "Decade" && t.year) {
      const decade = Math.floor(t.year / 10) * 10 + "s";
      if (libDecades.includes(decade)) bonus += 2;
    }
    return -(dist - bonus);
  }

  // Rank pool
  pool = pool
    .slice()
    .sort((a, b) => evScore(b) - evScore(a))
    .map((t) => ({ t, k: evScore(t) + (Math.random() * 2 - 1) * 2 }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.t);

  // Build out to duration, ensuring must-includes appear first
  const targetSec = Math.max(5, Math.round(duration * 60));
  const out: Track[] = [];
  const used = new Set<string>();

  // Ensure unique by title—artist combo
  const pushUnique = (t: Track) => {
    const key = (t.title || "") + "—" + (t.artist || "");
    if (used.has(key)) return false;
    out.push(t);
    used.add(key);
    return true;
  };

  // 1) Place must-include tracks first (if any)
  mustInclude.forEach((t) => pushUnique(t));

  // 2) Fill remaining from ranked pool
  let sum = out.reduce((acc, t) => acc + Math.max(120, Math.min(480, Math.round(t.duration || 210))), 0);
  for (const t of pool) {
    if (sum >= targetSec && out.length >= 6) break;
    if (!pushUnique(t)) continue;
    const d = Math.max(120, Math.min(480, Math.round(t.duration || 210)));
    sum += d;
  }

  try {
    localStorage.setItem("dw_current_playlist", JSON.stringify(out));
    localStorage.setItem("dw_last_playlist", JSON.stringify(out));
  } catch {}

  console.group("🌊 DeepWavz FullSelect Merge Build");
  console.log("Genres:", libGenres);
  console.log("Artists:", libArtists);
  console.log("Decades:", libDecades);
  console.log("Must Include Tracks:", libTracks);
  console.log("Bias:", libBias);
  console.log("Desired:", desiredMood, "Current:", currentMood);
  console.log("MoodReference:", moodReference.length, "moods loaded");
  console.groupEnd();

  return out;
}

// -------------------------------------------------------------
// 🔁 remixRejectedTracks — used by playlist screens for replacements
// -------------------------------------------------------------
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
