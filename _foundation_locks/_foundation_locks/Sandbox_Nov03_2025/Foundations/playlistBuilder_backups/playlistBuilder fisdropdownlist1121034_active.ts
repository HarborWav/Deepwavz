// 🎶 DeepWavz — Artist+Genre Emotion Integration Build (Nov 1, 2025 + Dynamic ArtistMap)
// -----------------------------------------------------------------------------
// ✅ Dynamically loads artistMoodOverrides.json (no Vite import crash)
// ✅ Tracks successful artist matches and fallback counts
// ✅ Maintains genre normalization + discovery + adaptive EV scoring
// ✅ Duration trim and remix logic unchanged
// ✅ Fully compatible with Gold Build (Oct31–Nov1)
// -----------------------------------------------------------------------------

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
// Debug flag
// ─────────────────────────────────────────────────────────────────────────────
const DEBUG_MODE = true;

// ─────────────────────────────────────────────────────────────────────────────
// Discovery → genre radius + mood flexibility
// ─────────────────────────────────────────────────────────────────────────────
function mapDiscoveryLevel(level: number) {
  if (level <= 40) return { genreScope: "strict" as const, valenceFlex: 0.10 };
  if (level <= 70) return { genreScope: "related" as const, valenceFlex: 0.25 };
  return { genreScope: "open" as const, valenceFlex: 0.40 };
}

// ─────────────────────────────────────────────────────────────────────────────
// Consolidated genre mapping (normalized to UI chips)
// ─────────────────────────────────────────────────────────────────────────────
const CONSOLIDATE_GENRE: Record<string, string> = {
  "rock": "Rock",
  "hard rock": "Rock",
  "hardrock": "Rock",
  "punk": "Rock",
  "metal": "Rock",
  "grunge": "Rock",
  "southern rock": "Rock",
  "boogie rock": "Rock",
  "classic rock": "Classic Rock",
  "alt": "Alternative",
  "alt. rock": "Alternative",
  "alt rock": "Alternative",
  "alternative": "Alternative",
  "alternative & punk": "Alternative",
  "indie": "Alternative",
  "pop": "Pop / Electronic",
  "easy listening": "Easy Listening",
  "adult contemporary": "Easy Listening",
  "dance": "Pop / Electronic",
  "edm": "Pop / Electronic",
  "electronic": "Pop / Electronic",
  "synthpop": "Pop / Electronic",
  "jazz": "Jazz / Blues",
  "blues": "Jazz / Blues",
  "jazz / blues": "Jazz / Blues",
  "country": "Folk / Country",
  "folk": "Folk / Country",
  "acoustic": "Folk / Country",
  "hip hop": "Hip-Hop",
  "hip-hop": "Hip-Hop",
  "hiphop": "Hip-Hop",
  "rap": "Hip-Hop",
  "r&b": "R&B",
  "rnb": "R&B",
  "classical": "Classical",
  "soundtrack": "Soundtrack",
  "ambient": "Ambient",
  "chill": "Ambient",
  "new age": "New Age",
  "reggae": "Reggae",
  "holiday": "Holiday",
  "books & spoken": "Spoken",
  "audiobook": "Spoken",
  "spoken": "Spoken",
  "podcast": "Spoken",
  "news": "Spoken",
  "genre": "Other",
  "unknown": "Other",
  "other": "Other",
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
// Genre emotion defaults
// ─────────────────────────────────────────────────────────────────────────────
const genreEmotionDefaults: Record<string, { valence: number; energy: number; mood: string }> = {
  "Easy Listening": { valence: 40, energy: 35, mood: "Relaxed / Warm" },
  "Classic Rock":   { valence: 60, energy: 65, mood: "Confident / Nostalgic" },
  "Rock":           { valence: 55, energy: 70, mood: "Energetic / Assertive" },
  "Pop / Electronic": { valence: 70, energy: 65, mood: "Upbeat / Bright" },
  "Alternative":    { valence: 50, energy: 60, mood: "Reflective / Cool" },
  "Jazz / Blues":   { valence: 45, energy: 45, mood: "Smooth / Contemplative" },
  "Folk / Country": { valence: 55, energy: 45, mood: "Earthy / Uplifting" },
  "Hip-Hop":        { valence: 55, energy: 65, mood: "Confident / Rhythmic" },
  "R&B":            { valence: 60, energy: 55, mood: "Warm / Groovy" },
  "Classical":      { valence: 45, energy: 40, mood: "Calm / Grand" },
  "Soundtrack":     { valence: 50, energy: 50, mood: "Cinematic / Varied" },
  "Ambient":        { valence: 40, energy: 30, mood: "Peaceful / Floating" },
  "Reggae":         { valence: 70, energy: 50, mood: "Chill / Positive" },
  "New Age":        { valence: 45, energy: 35, mood: "Meditative / Airy" },
  "Other":          { valence: 50, energy: 50, mood: "Neutral / Mixed" },
};

// ─────────────────────────────────────────────────────────────────────────────
// Blocked genres
// ─────────────────────────────────────────────────────────────────────────────
const BLOCKED_GENRES_LOWER = [
  "holiday","christmas","xmas","seasonal","hanukkah",
  "audiobook","podcast","spoken word","spoken",
  "books","book","interview","news","talk"
];
function isBlocked(tokensLower: string[]): boolean {
  return tokensLower.some((t) => BLOCKED_GENRES_LOWER.includes(t));
}

// ─────────────────────────────────────────────────────────────────────────────
// Environment / Activity modifiers
// ─────────────────────────────────────────────────────────────────────────────
function getMoodTargets(desiredMood: string, environment: string, activity: string) {
  let base =
    /calm|relax|peaceful|ambient/i.test(desiredMood) ? 30 :
    /tired|sleep|low battery/i.test(desiredMood)     ? 25 :
    /happy|party|excited|energ/i.test(desiredMood)   ? 70 :
    /focused|locked in/i.test(desiredMood)           ? 50 :
    /sad|blue/i.test(desiredMood)                    ? 35 : 50;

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
      moodHint: artistOverride.mood
    };
  }

  const genreDefault = genreEmotionDefaults[primaryGenreChip] || genreEmotionDefaults["Other"];
  return {
    valence: genreDefault.valence,
    energy: genreDefault.energy,
    source: "genre" as const,
    moodHint: genreDefault.mood
  };
}
function clamp01_100(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

// ─────────────────────────────────────────────────────────────────────────────
// Core Builder
// ─────────────────────────────────────────────────────────────────────────────
export async function buildPlaylist(journey: Journey) {
  console.group("🎶 DeepWavz Playlist Builder — Artist+Genre Emotion (Nov1_2025)");
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    selectedGenres = [],
    sourceMode = "local",
  } = journey;

  if (DEBUG_MODE) console.log("🌊 Inputs →", { currentMood, desiredMood, environment, activity, duration, discovery, selectedGenres });

  try {
    if (sourceMode === "streaming") {
      const mock = Array.from({ length: 10 }).map((_, i) => ({
        title: `${desiredMood} Wave ${i + 1}`,
        artist: "Harbor Studio",
        album: "Oceanic Sessions",
        genre: desiredMood,
        energy: Math.round(Math.random() * 100),
        valence: Math.round(Math.random() * 100),
        moodFit: Math.round(Math.random() * 100),
        rejected: false,
      }));
      if (DEBUG_MODE) console.log("🎧 buildPlaylist(): Using streaming mock data");
      console.groupEnd();
      return mock;
    }

    if (DEBUG_MODE) console.log("📀 buildPlaylist(): Using localMusicLibrary.json");
    const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
    const library: Track[] = await res.json();

    const normalized: Track[] = library.map((t) => {
      const raw = String(t.genre || "");
      const tokens = raw.split(/[;,|]/).map((x) => x.trim()).filter(Boolean);
      const first = tokens[0] || raw || "Other";
      const chip = normalizeGenreTag(first);
      return { ...t, genre: chip };
    });
    if (DEBUG_MODE)
      console.log("%c✅ Normalized unique genres:", "color: cyan; font-weight: bold;", [...new Set(normalized.map((t) => t.genre || "Other"))]);

    const { genreScope, valenceFlex } = mapDiscoveryLevel(discovery);
    if (DEBUG_MODE) console.log(`🧭 Discovery ${discovery}% → ${genreScope} mode (valence ±${Math.round(valenceFlex * 100)}%)`);

    const selNorm = normalizeSelectedGenres(selectedGenres);
    const filteredA = normalized.filter((t) => {
      const raw = String(t.genre || "Other");
      const tokensLower = raw.split(/[;,|]/).map((x) => x.trim().toLowerCase());
      if (isBlocked(tokensLower)) return false;
      let matchesGenre = true;
      if (selNorm.length > 0) {
        if (genreScope === "strict") {
          matchesGenre = selNorm.includes(normalizeGenreTag(raw));
        } else {
          matchesGenre = selNorm.some((s) => raw.toLowerCase().includes(s.toLowerCase().slice(0, 4)));
        }
      }
      return matchesGenre;
    });
    if (DEBUG_MODE) console.log(`📊 Post-filter (blocklist + genre scope): ${filteredA.length} tracks`);

    let artistCount = 0, genreCount = 0, trackVE = 0;
    const enriched = filteredA.map((t) => {
      const chip = String(t.genre || "Other");
      const picked = pickVEForTrack(t, chip);
      if (picked.source === "artist") artistCount++;
      else if (picked.source === "genre") genreCount++;
      else trackVE++;
      const mood = t.mood || picked.moodHint || genreEmotionDefaults[chip]?.mood || "Neutral";
      return { ...t, valence: picked.valence, energy: picked.energy, mood };
    });

    if (DEBUG_MODE) {
      const total = enriched.length;
      console.log(`🎭 Artist mood coverage: ${artistCount}/${total} (${total ? Math.round((artistCount/total)*100) : 0}%)`);
      console.log(`🪶 Genre fallback used: ${genreCount}`);
      console.log(`📼 Tracks with native VE: ${trackVE}`);
    }

    const { targetValence, targetEnergy } = getMoodTargets(desiredMood, environment, activity);
    if (DEBUG_MODE) console.log(`🌀 Adaptive EV → targets val=${targetValence} eng=${targetEnergy}`);

    const scored = enriched.map((t) => {
      const v = clamp01_100(t.valence ?? 50);
      const e = clamp01_100(t.energy ?? 50);
      const dv = Math.abs(v - targetValence) * (1 + valenceFlex);
      const de = Math.abs(e - targetEnergy) * 0.50;
      const moodFit = Math.max(0, Math.min(100, 100 - (dv + de)));
      return { ...t, valence: v, energy: e, moodFit };
    });

    const sorted = scored.sort((a, b) => (b.moodFit ?? 0) - (a.moodFit ?? 0));
    if (DEBUG_MODE)
      console.log("🎚️ EV scoring active → top sample:", sorted.slice(0, 3).map(t => ({
        title: t.title, artist: t.artist, genre: t.genre, moodFit: Math.round(t.moodFit)
      })));

    const discoveryFactor = Math.min(1, Math.max(0, discovery / 100));
    const discoveryLimit = Math.max(10, Math.floor(sorted.length * (discoveryFactor || 0.5)));
    let pool = sorted.slice(0, discoveryLimit);
    if (DEBUG_MODE) console.log(`🧪 Discovery pool → ${pool.length}/${sorted.length} (factor=${discoveryFactor})`);

    const MAX_SECONDS = Math.max(60, Math.floor(duration) * 60);
    let totalSec = 0;
    const trimmed: Track[] = [];
    for (const t of pool) {
      const sec = (typeof t.duration === "number" && t.duration! > 0) ? t.duration! : 180;
      if (totalSec + sec > MAX_SECONDS && trimmed.length > 0) break;
      trimmed.push(t);
      totalSec += sec;
    }
    if (DEBUG_MODE) console.log(`⏱ Duration cap → target ${duration}m, result tracks=${trimmed.length}, total≈${Math.round(totalSec/60)}m`);

    if (DEBUG_MODE && trimmed.length) {
      const avgV = Math.round(trimmed.reduce((s, t) => s + (t.valence || 0), 0) / trimmed.length);
      const avgE = Math.round(trimmed.reduce((s, t) => s + (t.energy  || 0), 0) / trimmed.length);
      console.log(`📈 Final avg VE → valence=${avgV}, energy=${avgE}`);
    }

    console.groupEnd();
    return trimmed;
  } catch (err) {
    console.error("❌ Playlist Builder Error:", err);
    console.groupEnd();
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Remix
// ─────────────────────────────────────────────────────────────────────────────
export async function remixRejectedTracks(journey: Journey, prevTracks: Track[], rejectedIndices: number[]) {
  console.group("🔁 Remix Cycle — Artist+Genre Emotion v4");
  console.log("Rejected indices:", rejectedIndices);

  try {
    const fresh = await buildPlaylist(journey);
    if (DEBUG_MODE) console.log("🎶 Fresh pool:", fresh.map((f) => f.title));

    const previouslyUsed = new Set(prevTracks.map((t) => (t.title || "").toLowerCase()));
    const uniqueFresh = fresh.filter((t) => !previouslyUsed.has((t.title || "").toLowerCase()));
    const sourcePool = uniqueFresh.length >= rejectedIndices.length ? uniqueFresh : fresh;

    const remixed = [...prevTracks];
    const used = new Set(previouslyUsed);
    const available = [...sourcePool];
    let replacementsMade = 0;

    for (const idx of rejectedIndices) {
      if (available.length === 0) break;
      let replacement: Track | undefined;
      let tries = 0;
      while (tries < available.length && !replacement) {
        const pick = Math.floor(Math.random() * available.length);
        const candidate = available.splice(pick, 1)[0];
        const key = (candidate.title || "").toLowerCase();
        if (!used.has(key)) {
          replacement = candidate;
          used.add(key);
        }
        tries++;
      }

      if (replacement) {
        remixed[idx] = { ...replacement, replacedAt: new Date().toISOString() };
        if (DEBUG_MODE) console.log(`🎵 Replaced [${idx}] → ${replacement.title}`);
        replacementsMade++;
      } else {
        console.warn(`⚠️ No unique replacement found for [${idx}]`);
      }
    }

    if (replacementsMade === 0 && typeof window !== "undefined") {
      const msg = "🚫 No unique replacements available — try increasing Discovery % or adding more genres.";
      console.warn(msg);
      window.dispatchEvent(new CustomEvent("harborwavz:remixNotice", { detail: { message: msg } }));
    }

    if (DEBUG_MODE) console.log(`🪄 Remix done → ${replacementsMade} replacements`);
    console.groupEnd();
    return remixed;
  } catch (err) {
    console.error("❌ Remix error:", err);
    console.groupEnd();
    return prevTracks;
  }
}
