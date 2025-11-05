// playlistBuilder_v3_SeasonalKeywordFix_Oct27_2025.ts
// -------------------------------------------------------------
// ✅ Seasonal keyword exclusion (unless includeSeasonal = true)
// ✅ Honors selectedGenres + journey (current/desired/activity/env)
// ✅ Simple EV scoring + duration sizing
// ✅ Remix helper preserved
// ✅ Neutral mood rebalancing + extended seasonal filtering — Oct 28 2025
// ✅ Integrated with moodReference.ts — Oct 28 2025
// ✅ Added mood affinity scoring — Oct 28 2025
// ✅ Added buildJourneyPlaylist (HarborWavZ emotional progression) — Oct 28 2025
// ✅ Added progressive mood weighting inside journey builder — Oct 28 2025
// ✅ v3b Update — Balanced current↔desired weighting + genre proxies — Oct 29 2025
// ✅ Mood diversity & early-stage bias patch — Oct 29 2025
// -------------------------------------------------------------
import { moodReference, getMoodProfile } from "@/Foundations/moodReference";

export type Journey = {
  currentMood?: string;
  desiredMood?: string;
  environment?: string;
  activity?: string;
  duration?: number;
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
  energy?: number;
  valence?: number;
  duration?: number;
};

const seasonalKeywords = [
  "christmas","xmas","holiday","seasonal","winter","santa","halloween","spooky","easter"
];

const excludedGenres = ["spoken", "audiobook", "podcast", "story"];

const genreMoodHints: Record<string, string> = {
  folk: "Calm",
  acoustic: "Calm",
  ambient: "Calm",
  jazz: "Hopeful",
  blues: "Sad",
  pop: "Happy",
  dance: "Energized",
  classical: "Calm",
  rock: "Uplifting",
  soul: "Hopeful",
  country: "Hopeful",
};

function getIncludeSeasonal(): boolean {
  try {
    return localStorage.getItem("dw_include_seasonal") === "true";
  } catch { return false; }
}

// -------------------------------------------------------------
// 🎧 buildPlaylist (unchanged)
// -------------------------------------------------------------
export async function buildPlaylist(journey: Journey): Promise<Track[]> {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    duration = 30,
    selectedGenres = []
  } = journey;

  const includeSeasonal = getIncludeSeasonal();
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  const lib: Track[] = await res.json();

  let pool = lib.filter((t) => {
    const g = (t.genre || "").toLowerCase();
    const title = (t.title || "").toLowerCase();
    if (!includeSeasonal && seasonalKeywords.some((kw) => g.includes(kw) || title.includes(kw))) return false;
    if (excludedGenres.some((kw) => g.includes(kw))) return false;
    return true;
  });

  if (currentMood === "Neutral" || desiredMood === "Neutral") {
    pool = pool.filter((t) => {
      if ((t.mood || "").toLowerCase() === "neutral") return Math.random() < 0.3;
      return true;
    });
  }

  if (selectedGenres.length > 0) {
    const set = new Set(selectedGenres.map((g) => g.trim()));
    pool = pool.filter((t) => set.has((t.genre || "Other").trim()));
  }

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
    if (t.mood && desiredMood) {
      const tm = t.mood.toLowerCase();
      const dm = desiredMood.toLowerCase();
      if (tm.includes(dm) || dm.includes(tm)) bonus += 10;
    }
    return -(dist - bonus);
  }

  pool = pool
    .slice()
    .sort((a, b) => evScore(b) - evScore(a))
    .map((t) => ({ t, k: evScore(t) + (Math.random() * 2 - 1) * 2 }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.t);

  const targetSec = Math.max(5, Math.round(duration * 60));
  const out: Track[] = [];
  let sum = 0;
  for (const t of pool) {
    const d = Math.max(120, Math.min(480, Math.round(t.duration || 210)));
    if (sum + d > targetSec && out.length >= 6) break;
    out.push(t);
    sum += d;
    if (sum >= targetSec) break;
  }

  try {
    localStorage.setItem("dw_current_playlist", JSON.stringify(out));
    localStorage.setItem("dw_last_playlist", JSON.stringify(out));
  } catch {}

  console.log("🧭 DeepWavz MoodReference available:", moodReference.length, "moods loaded");
  return out;
}

// -------------------------------------------------------------
// 🔁 remixRejectedTracks (unchanged)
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

// -------------------------------------------------------------
// 🌊 buildJourneyPlaylist — HarborWavZ Emotional Arc Builder (v3b Balanced + Mood Bias)
// -------------------------------------------------------------
export async function buildJourneyPlaylist(journey: Journey): Promise<Track[]> {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    duration = 30,
    selectedGenres = []
  } = journey;

  const startProfile = getMoodProfile(currentMood);
  const endProfile = getMoodProfile(desiredMood);
  const start = startProfile || { valence: 55, energy: 55 };
  const end = endProfile || { valence: 60, energy: 55 };

  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  let lib: Track[] = await res.json();

  const includeSeasonal = localStorage.getItem("dw_include_seasonal") === "true";
  lib = lib.filter((t) => {
    const g = (t.genre || "").toLowerCase();
    const title = (t.title || "").toLowerCase();
    if (!includeSeasonal && seasonalKeywords.some((kw) => g.includes(kw) || title.includes(kw))) return false;
    if (excludedGenres.some((kw) => g.includes(kw))) return false;
    return true;
  });

  // 🎼 apply genre proxies to fill missing moods
  lib = lib.map((t) => ({
    ...t,
    mood: t.mood || genreMoodHints[t.genre?.toLowerCase() || ""] || "Neutral",
  }));

  if (selectedGenres.length > 0) {
    const set = new Set(selectedGenres.map((g) => g.trim()));
    lib = lib.filter((t) => set.has((t.genre || "Other").trim()));
  }

  // 🧩 Mood diversity & early-stage biasing patch
  const lowValenceMoods = ["calm", "melancholic", "sad", "reflective"];
  const highValenceMoods = ["happy", "uplifting", "energized"];
  lib = lib.map((t) => {
    const mood = (t.mood || "").toLowerCase();
    const clone = { ...t };
    const rarityBoost =
      lowValenceMoods.includes(mood) && Math.random() < 0.4 ? 0.15 :
      highValenceMoods.includes(mood) ? -0.05 : 0;
    if (rarityBoost !== 0) {
      clone.valence = Math.max(10, Math.min(90, (t.valence ?? 50) * (1 + rarityBoost)));
      clone.energy = Math.max(10, Math.min(90, (t.energy ?? 50) * (1 + rarityBoost / 2)));
    }
    return clone;
  });
  console.log("🧪 Mood diversity patch active — low-valence moods boosted early in curve");

  const totalSec = Math.max(5, Math.round(duration * 60));
  const avgLength = 240;
  const steps = Math.max(6, Math.min(12, Math.round(totalSec / avgLength)));

  const gradient = Array.from({ length: steps }, (_, i) => ({
    v: start.valence + (end.valence - start.valence) * (i / (steps - 1)),
    e: start.energy + (end.energy - start.energy) * (i / (steps - 1))
  }));

  function evScore(t: Track, target: { v: number; e: number }, stepIndex: number, totalSteps: number) {
    const v = t.valence ?? 50;
    const e = t.energy ?? 50;
    const dv = Math.abs(v - target.v);
    const de = Math.abs(e - target.e);
    let dist = (dv * 0.6 + de * 0.4);
    const progress = stepIndex / Math.max(1, totalSteps - 1);
    const currentWeight = 1 - progress;
    const desiredWeight = progress;

    const currentProfile = getMoodProfile(currentMood);
    const desiredProfile = getMoodProfile(desiredMood);
    const blendedValence =
      (currentProfile?.valence ?? 55) * currentWeight +
      (desiredProfile?.valence ?? 60) * desiredWeight;
    const blendedEnergy =
      (currentProfile?.energy ?? 55) * currentWeight +
      (desiredProfile?.energy ?? 60) * desiredWeight;

    const blendPenalty =
      Math.abs(v - blendedValence) * 0.5 + Math.abs(e - blendedEnergy) * 0.3;
    dist += blendPenalty;

    if ((t.mood || "").toLowerCase() === "neutral" && progress > 0.25) dist *= 1.3;
    if (t.mood && desiredMood && t.mood.toLowerCase().includes(desiredMood.toLowerCase())) dist *= 0.85;

    return -dist;
  }

  const out: Track[] = [];
  const used = new Set<string>();

  for (let i = 0; i < gradient.length; i++) {
    const step = gradient[i];
    const ranked = lib
      .filter((t) => !used.has(t.title))
      .map((t) => ({ t, score: evScore(t, step, i, gradient.length) }))
      .sort((a, b) => b.score - a.score);

    if (ranked.length > 0) {
      const pick = ranked[Math.floor(Math.random() * Math.min(3, ranked.length))].t;
      out.push(pick);
      used.add(pick.title);
    }
  }

  let sum = 0;
  const final: Track[] = [];
  for (const t of out) {
    const d = Math.max(120, Math.min(480, Math.round(t.duration || 210)));
    if (sum + d > totalSec && final.length >= 6) break;
    final.push(t);
    sum += d;
    if (sum >= totalSec) break;
  }

  try {
    localStorage.setItem("dw_current_playlist", JSON.stringify(final));
    localStorage.setItem("dw_last_playlist", JSON.stringify(final));
  } catch {}

  console.group("🌊 HarborWavZ Journey Build — v3b Balanced + Mood Bias");
  console.log(`From '${currentMood}' → '${desiredMood}' in ${steps} steps`);
  console.log("Gradient:", gradient);
  console.table(final.map(t => ({
    Title: t.title,
    Mood: t.mood,
    Valence: t.valence,
    Energy: t.energy
  })));
  console.groupEnd();

  return final;
}
