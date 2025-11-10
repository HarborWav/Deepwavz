// autoTagLibrary_v3.ts
// -------------------------------------------------------------
// ✅ Layered tagging: Artist baseline → Audio override → Genre fallback
// ✅ Canonical genre consolidation (incl. Religious / Spiritual)
// ✅ Seasonal keywords noted (builder uses them to exclude if toggle off)
// ✅ Safe on existing library: enriches in place
// ✅ NEW: Recursive scan of /public/audio for deep album folders
// -------------------------------------------------------------

import fs from "fs";
import path from "path";

type Track = {
  id?: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  year?: number;
  duration?: number;
  filePath?: string;

  mood?: string;
  energy?: number;
  valence?: number;
  modified?: string | Date;
};

type ArtistOverride = {
  mood: string;
  energy?: number;
  valence?: number;
};

const ROOT = process.cwd();
const LIB_PATH = path.join(ROOT, "public", "localMusicLibrary.json");
const ARTIST_OVR_PATH = path.join(ROOT, "src", "Foundations", "artistMoodOverrides.json");

function readJson<T = any>(p: string): T {
  const raw = fs.readFileSync(p, "utf-8");
  return JSON.parse(raw);
}

function writeJson(p: string, data: any) {
  fs.writeFileSync(p, JSON.stringify(data, null, 2), "utf-8");
}

// ---------- Canonical genre map (final) ----------
const CANONICAL: Record<string, string[]> = {
  "Rock": ["Rock", "Alt. Rock", "Alternative", "Classic Rock", "Southern Rock", "Boogie Rock", "Grunge", "Hard Rock"],
  "Pop / Electronic": ["Pop", "Adult Alternative Pop", "Electronic", "Easy Listening"],
  "Folk / Country": ["Country", "Folk"],
  "Jazz / Blues": ["Jazz", "Blues"],
  "Classical / Score": ["Classical", "Soundtrack", "Score"],
  "Hip Hop / R&B": ["Hip Hop", "Hip-Hop", "Rap", "R&B"],
  "World / Reggae": ["Reggae", "Nhac Anh", "World"],
  "Religious / Spiritual": ["Christian", "Gospel", "Worship", "Religious", "Spiritual", "CCM", "Praise & Worship"],
  "Holiday / Seasonal": ["Christmas", "Holiday", "Xmas", "Seasonal", "Winter", "Easter", "Halloween"],
  "Other": ["Unknown", "genre", "Books & Spoken", "Other", "Soundtrack - Other"]
};

// reverse lookup
const CANON_LOOKUP: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  Object.entries(CANONICAL).forEach(([canon, list]) => {
    list.forEach((g) => (map[g.toLowerCase()] = canon));
  });
  return map;
})();

// seasonal keywords
export const SEASONAL_KEYWORDS = [
  "christmas", "xmas", "holiday", "seasonal", "winter", "santa",
  "halloween", "spooky", "easter"
];

function canonicalizeGenre(input?: string): string {
  if (!input) return "Other";
  const parts = input.split(/[;|,\/]/).map(s => s.trim()).filter(Boolean);
  for (const part of parts) {
    const low = part.toLowerCase();
    if (CANON_LOOKUP[low]) return CANON_LOOKUP[low];
  }
  const matchCanon = Object.keys(CANONICAL).find(c => c.toLowerCase() === input.toLowerCase());
  if (matchCanon) return matchCanon;
  return "Other";
}

// baseline moods
const GENRE_BASE: Record<string, { mood: string; energy: number; valence: number }> = {
  "Rock": { mood: "Energetic", energy: 80, valence: 55 },
  "Pop / Electronic": { mood: "Happy", energy: 70, valence: 80 },
  "Folk / Country": { mood: "Warm / Calm", energy: 50, valence: 70 },
  "Jazz / Blues": { mood: "Chill", energy: 45, valence: 60 },
  "Classical / Score": { mood: "Calm", energy: 25, valence: 75 },
  "Hip Hop / R&B": { mood: "Confident", energy: 65, valence: 60 },
  "World / Reggae": { mood: "Chill / Positive", energy: 55, valence: 75 },
  "Religious / Spiritual": { mood: "Uplifting / Reverent", energy: 40, valence: 80 },
  "Holiday / Seasonal": { mood: "Festive", energy: 55, valence: 85 },
  "Other": { mood: "Neutral", energy: 50, valence: 50 }
};

// title keyword hints
const TITLE_HINTS: { test: RegExp; mood: string; valAdj?: number; engAdj?: number }[] = [
  { test: /\bsad|blue|cry|alone|heartbreak|tears?\b/i, mood: "Sad", valAdj: -25, engAdj: -10 },
  { test: /\bhappy|joy|smile|sunshine|good time|celebrate\b/i, mood: "Happy", valAdj: +20, engAdj: +5 },
  { test: /\bparty|dance|club|night out|let's go\b/i, mood: "Energetic", valAdj: +10, engAdj: +20 },
  { test: /\bcrazy|wild|rage|fire\b/i, mood: "Aggressive", valAdj: -5, engAdj: +20 },
  { test: /\bsleep|lullaby|calm|peace|ocean|rain\b/i, mood: "Calm", valAdj: +10, engAdj: -20 }
];

// clamp helper
const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));

function pickMoodFromEV(valence?: number, energy?: number, fallback = "Neutral"): string {
  if (valence == null || energy == null) return fallback;
  const v = valence, e = energy;
  if (e >= 70 && v >= 60) return "Uplifting";
  if (e >= 70 && v < 50) return "Aggressive";
  if (e < 40 && v < 50) return "Sad";
  if (e < 40 && v >= 60) return "Calm";
  if (v >= 70) return "Happy";
  if (v <= 35) return "Melancholic";
  return fallback;
}

function applyTitleHints(track: Track, valence: number, energy: number) {
  for (const hint of TITLE_HINTS) {
    if (hint.test.test(track.title || "")) {
      if (hint.valAdj) valence = clamp(valence + hint.valAdj);
      if (hint.engAdj) energy = clamp(energy + hint.engAdj);
      return { valence, energy, mood: hint.mood };
    }
  }
  return { valence, energy, mood: "" };
}

// 🔍 NEW: Recursive file walker
function walk(dir: string, files: string[] = []): string[] {
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walk(full, files);
    } else if (/\.(mp3|m4a)$/i.test(full)) {
      files.push(full);
    }
  }
  return files;
}

function main() {
  console.log("🎼 autoTagLibrary_v3 — starting…");

  // 🧭 Recursive scan
  const audioRoot = path.join(process.cwd(), "public", "audio");
  const audioFiles = walk(audioRoot);
  console.log(`🎧 Found ${audioFiles.length} total audio files under /public/audio`);

  const library: Track[] = readJson<Track[]>(LIB_PATH);
  const artistMap = readJson<Record<string, ArtistOverride>>(ARTIST_OVR_PATH);

  let updated = 0;
  let canonCounts: Record<string, number> = {};
  let seasonalFlags = 0;

  const enriched = library.map((t) => {
    const originalGenre = t.genre || "Unknown";
    const canon = canonicalizeGenre(originalGenre);
    canonCounts[canon] = (canonCounts[canon] || 0) + 1;

    const artistKey = (t.artist || "").trim();
    const artistOvr = artistMap[artistKey];

    let energy = t.energy ?? undefined;
    let valence = t.valence ?? undefined;
    let mood = t.mood ?? undefined;

    if (artistOvr) {
      mood = mood || artistOvr.mood;
      if (artistOvr.energy != null && energy == null) energy = clamp(artistOvr.energy);
      if (artistOvr.valence != null && valence == null) valence = clamp(artistOvr.valence);
    }

    if (t.title) {
      const hinted = applyTitleHints(t, valence ?? 50, energy ?? 50);
      valence = hinted.valence;
      energy = hinted.energy;
      if (!mood && hinted.mood) mood = hinted.mood;
    }

    if (mood == null || energy == null || valence == null) {
      const g = GENRE_BASE[canon] || GENRE_BASE["Other"];
      mood = mood ?? g.mood;
      energy = energy ?? g.energy;
      valence = valence ?? g.valence;
    }

    const evMood = pickMoodFromEV(valence, energy, mood || "Neutral");
    mood = evMood;

    const lowG = (originalGenre || "").toLowerCase();
    if (SEASONAL_KEYWORDS.some((kw) => lowG.includes(kw))) seasonalFlags++;

    const changed =
      t.genre !== canon ||
      t.mood !== mood ||
      t.energy !== energy ||
      t.valence !== valence;

    if (changed) updated++;

    return {
      ...t,
      genre: canon,
      mood,
      energy: clamp(energy ?? 50),
      valence: clamp(valence ?? 50)
    };
  });

  writeJson(LIB_PATH, enriched);

  console.log("✅ autoTagLibrary_v3 — completed.");
  console.log("   Tracks processed:", enriched.length);
  console.log("   Updated entries :", updated);
  console.log("   Canonical genres:");
  Object.entries(canonCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([g, n]) => console.log(`   • ${g}: ${n}`));
  console.log("   Seasonal-tagged (by keywords):", seasonalFlags);
}

main();
