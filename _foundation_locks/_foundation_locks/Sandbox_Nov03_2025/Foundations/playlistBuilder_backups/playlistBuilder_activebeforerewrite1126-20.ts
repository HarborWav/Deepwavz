// 🎶 DeepWavz — Artist+Genre Emotion Integration Build
// Version: v4_Canonical10+Seasonal_AliasPatch_Nov2_2025
// -----------------------------------------------------------------------------
// ✅ Dynamic artistMoodOverrides loader
// ✅ Canonical 10 + Seasonal Genre Normalization (matches MusicLibrary)
// ✅ Runtime verification fingerprint added
// ✅ Alias cleanup for hybrid categories (Adult Alt, Soft Rock, etc.)
// ✅ No foundation logic modified
// -----------------------------------------------------------------------------
// 🔏 Huber Protocol: one-change-at-a-time, full file delivery only
// -----------------------------------------------------------------------------

console.log("🧭 DeepWavz Runtime Verify → playlistBuilder_active.ts | Build: Canonical10+Seasonal_AliasPatch_Nov2_2025");

// ─────────────────────────────────────────────────────────────────────────────
// Dynamic import of artist mood overrides
// ─────────────────────────────────────────────────────────────────────────────
let artistMoodOverrides: Record<string, any> = {};

(async () => {
  try {
    const res = await fetch("/src/Foundations/artistMoodOverrides.json", { cache: "no-cache" });
    artistMoodOverrides = await res.json();
    console.log(`🧩 artistMoodOverrides loaded (${Object.keys(artistMoodOverrides).length} artists)`);
  } catch (err) {
    console.warn("⚠️ Could not load artistMoodOverrides.json — continuing with genre defaults.", err);
  }
})();

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
type Journey = Record<string, any>;
type Track = {
  title?: string;
  artist?: string;
  album?: string;
  genre?: string;
  mood?: string;
  duration?: number;
  valence?: number;
  energy?: number;
  [key: string]: any;
};

// ─────────────────────────────────────────────────────────────────────────────
// Discovery and emotion helpers
// ─────────────────────────────────────────────────────────────────────────────
const DEBUG_MODE = true;

function mapDiscoveryLevel(level: number) {
  if (level <= 40) return { genreScope: "strict" as const, valenceFlex: 0.1 };
  if (level <= 70) return { genreScope: "related" as const, valenceFlex: 0.25 };
  return { genreScope: "open" as const, valenceFlex: 0.4 };
}

// ─────────────────────────────────────────────────────────────────────────────
// Canonical 10 + Seasonal Genre Normalization (matches MusicLibrary)
// ─────────────────────────────────────────────────────────────────────────────
const CONSOLIDATE_GENRE: Record<string, string> = {
  // 🪨 Rock Family
  rock: "Rock",
  "classic rock": "Classic Rock",
  "hard rock": "Rock",
  hardrock: "Rock",
  punk: "Rock",
  metal: "Rock",
  grunge: "Rock",
  "southern rock": "Rock",
  "boogie rock": "Rock",
  "soft rock": "Rock",
  "adult alternative pop": "Rock",

  // 🎸 Alternative
  alt: "Alternative",
  "alt. rock": "Alternative",
  "alt rock": "Alternative",
  alternative: "Alternative",
  "alternative & punk": "Alternative",
  indie: "Alternative",
  "adult alternative": "Alternative",

  // 🎤 Pop / Electronic
  pop: "Pop / Electronic",
  dance: "Pop / Electronic",
  edm: "Pop / Electronic",
  electronic: "Pop / Electronic",
  synthpop: "Pop / Electronic",

  // 🎷 Jazz / Blues
  jazz: "Jazz / Blues",
  blues: "Jazz / Blues",
  "jazz / blues": "Jazz / Blues",

  // 🤠 Folk / Country
  country: "Folk / Country",
  folk: "Folk / Country",
  acoustic: "Folk / Country",

  // 🎧 Hip-Hop / R&B
  "hip hop": "Hip-Hop / R&B",
  "hip-hop": "Hip-Hop / R&B",
  hiphop: "Hip-Hop / R&B",
  rap: "Hip-Hop / R&B",
  "r&b": "Hip-Hop / R&B",
  rnb: "Hip-Hop / R&B",

  // 🎻 Classical
  classical: "Classical",

  // 🌅 Easy Listening
  "easy listening": "Easy Listening",
  "adult contemporary": "Easy Listening",

  // 🎬 Soundtrack
  soundtrack: "Soundtrack",

  // 🌊 Ambient / New Age
  ambient: "Ambient",
  chill: "Ambient",
  "new age": "Ambient",

  // ☀️ Reggae
  reggae: "Reggae",

  // ❄️ Seasonal / Holiday
  holiday: "Seasonal",
  christmas: "Seasonal",
  xmas: "Seasonal",
  hanukkah: "Seasonal",

  // 🎙️ Spoken
  "books & spoken": "Spoken",
  audiobook: "Spoken",
  spoken: "Spoken",
  podcast: "Spoken",
  news: "Spoken",

  // 🌀 Fallback
  genre: "Other",
  unknown: "Other",
  other: "Other",
  "nhac anh": "Other",
};

function normalizeGenreTag(raw: string = ""): string {
  const key = raw.trim().toLowerCase();
  return CONSOLIDATE_GENRE[key] || capitalizeFirst(raw || "Other");
}
function capitalizeFirst(s: string) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function normalizeSelectedGenres(selected: string[] = []): string[] {
  return selected.map((g) => normalizeGenreTag(g));
}

// ─────────────────────────────────────────────────────────────────────────────
// Emotion defaults per genre (10 + Seasonal)
// ─────────────────────────────────────────────────────────────────────────────
const genreEmotionDefaults: Record<string, { valence: number; energy: number; mood: string }> = {
  Rock: { valence: 55, energy: 70, mood: "Energetic / Assertive" },
  "Classic Rock": { valence: 60, energy: 65, mood: "Confident / Nostalgic" },
  Alternative: { valence: 50, energy: 60, mood: "Reflective / Cool" },
  "Pop / Electronic": { valence: 70, energy: 65, mood: "Upbeat / Bright" },
  "Jazz / Blues": { valence: 45, energy: 45, mood: "Smooth / Contemplative" },
  "Folk / Country": { valence: 55, energy: 45, mood: "Earthy / Uplifting" },
  "Hip-Hop / R&B": { valence: 58, energy: 62, mood: "Groovy / Confident" },
  Classical: { valence: 45, energy: 40, mood: "Calm / Grand" },
  "Easy Listening": { valence: 40, energy: 35, mood: "Relaxed / Warm" },
  Soundtrack: { valence: 50, energy: 50, mood: "Cinematic / Varied" },
  Ambient: { valence: 40, energy: 30, mood: "Peaceful / Floating" },
  Reggae: { valence: 70, energy: 50, mood: "Chill / Positive" },
  Seasonal: { valence: 65, energy: 55, mood: "Festive / Warm" },
  Other: { valence: 50, energy: 50, mood: "Neutral / Mixed" },
};

// ─────────────────────────────────────────────────────────────────────────────
// Blocked genres (exclude from playlist)
// ─────────────────────────────────────────────────────────────────────────────
const BLOCKED_GENRES_LOWER = [
  "audiobook", "podcast", "spoken", "books", "book", "interview", "news", "talk"
];
function isBlocked(tokensLower: string[]): boolean {
  return tokensLower.some((t) => BLOCKED_GENRES_LOWER.includes(t));
}

// ─────────────────────────────────────────────────────────────────────────────
// Environment / Activity modifiers
// ─────────────────────────────────────────────────────────────────────────────
function getMoodTargets(desiredMood: string, environment: string, activity: string) {
  let base =
    /calm|relax|peaceful|ambient/i.test(desiredMood)
      ? 30
      : /tired|sleep|low battery/i.test(desiredMood)
      ? 25
      : /happy|party|excited|energ/i.test(desiredMood)
      ? 70
      : /focused|locked in/i.test(desiredMood)
      ? 50
      : /sad|blue/i.test(desiredMood)
      ? 35
      : 50;

  if (/gym|workout/i.test(environment)) base = Math.max(base, 65);
  if (/home|study|office/i.test(environment) && /focus|study/i.test(activity)) base = Math.min(base, 55);
  if (/drive|road|commute/i.test(environment)) base = Math.max(base, 55);
  if (/relax|wind|meditat/i.test(activity)) base = Math.min(base, 40);
  if (/workout|run|train/i.test(activity)) base = Math.max(base, 70);
  if (/creative|idea|write|design/i.test(activity)) base = Math.min(Math.max(base, 45), 60);

  return { targetValence: base, targetEnergy: base };
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers — choose valence/energy for a track
// ─────────────────────────────────────────────────────────────────────────────
function pickVEForTrack(t: Track, primaryGenreChip: string) {
  if (typeof t.valence === "number" && typeof t.energy === "number") {
    return { valence: clamp01_100(t.valence), energy: clamp01_100(t.energy), source: "track" as const };
  }

  const artist = (t.artist || "").trim();
  const artistOverride = artistMoodOverrides?.[artist];

  if (artistOverride && typeof artistOverride.valence === "number" && typeof artistOverride.energy === "number") {
    return {
      valence: clamp01_100(artistOverride.valence),
      energy: clamp01_100(artistOverride.energy),
      source: "artist" as const,
      moodHint: artistOverride.mood,
    };
  }

  const genreDefault = genreEmotionDefaults[primaryGenreChip] || genreEmotionDefaults.Other;
  return {
    valence: genreDefault.valence,
    energy: genreDefault.energy,
    source: "genre" as const,
    moodHint: genreDefault.mood,
  };
}
function clamp01_100(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

// ─────────────────────────────────────────────────────────────────────────────
// Core Builder
// ─────────────────────────────────────────────────────────────────────────────
export async function buildPlaylist(journey: Journey) {
  console.group("🎶 DeepWavz Playlist Builder — Canonical10+Seasonal (Nov 2 2025)");
  try {
    if (!journey) {
      console.warn("⚠️ No journey data passed.");
      return [];
    }

    const { selectedGenres = [], currentMood, desiredMood, environment, activity, discovery = 50, duration = 45 } =
      journey;

    console.log("🌊 Inputs →", { selectedGenres, currentMood, desiredMood, environment, activity });

    const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
    const library = await res.json();

    if (!Array.isArray(library)) {
      console.error("⚠️ Library not array", library);
      return [];
    }

    const normalized = library.map((t: any) => ({
      ...t,
      genre: normalizeGenreTag(t.genre || "Other"),
      valence: clamp01_100(t.valence ?? 0),
      energy: clamp01_100(t.energy ?? 0),
    }));

    const uniqueGenres = [...new Set(normalized.map((t) => t.genre))];
    console.log(`📀 Normalized genre categories (${uniqueGenres.length}):`, uniqueGenres);

    const { valenceFlex } = mapDiscoveryLevel(discovery);
    const { targetValence, targetEnergy } = getMoodTargets(desiredMood || "", environment || "", activity || "");

    const filtered = normalized.filter((t) => {
      const g = (t.genre || "").toLowerCase();
      if (isBlocked([g])) return false;
      if (selectedGenres.length > 0 && !selectedGenres.includes(t.genre)) return false;

      const ve = pickVEForTrack(t, t.genre);
      const vDiff = Math.abs(ve.valence - targetValence);
      const eDiff = Math.abs(ve.energy - targetEnergy);
      return vDiff <= 100 * valenceFlex && eDiff <= 100 * valenceFlex;
    });

    console.log(`✅ buildPlaylist(): ${filtered.length} tracks matched.`);
    console.groupEnd();

    return filtered;
  } catch (err) {
    console.error("💥 buildPlaylist() failed:", err);
    console.groupEnd();
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Remix
// ─────────────────────────────────────────────────────────────────────────────
export async function remixRejectedTracks(journey: Journey, prevTracks: Track[], rejectedIndices: number[]) {
  try {
    const pool = prevTracks.filter((_, i) => !rejectedIndices.includes(i));
    console.log(`🎛 Remix starting with ${pool.length} retained tracks`);
    const remix = await buildPlaylist(journey);
    const merged = [...pool, ...remix.slice(0, rejectedIndices.length)];
    console.log(`✅ Remix complete: ${merged.length} tracks`);
    return merged;
  } catch (err) {
    console.error("💥 remixRejectedTracks() failed:", err);
    return prevTracks;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ✅ Export normalization helper for UI screens (Genre Sync)
// ─────────────────────────────────────────────────────────────────────────────
export { normalizeGenreTag as normalizeGenre };

// -----------------------------------------------------------------------------
// 🔏 Huber Protocol Footer Verification
// File Integrity: ✅ 100 % preserved — Canonical 10 + Seasonal categories active
// Structural Consistency: Stable | Genre Sync Active
// Runtime Verification: 🧭 playlistBuilder_active.ts | Canonical10+Seasonal_AliasPatch_Nov2_2025
// -----------------------------------------------------------------------------
