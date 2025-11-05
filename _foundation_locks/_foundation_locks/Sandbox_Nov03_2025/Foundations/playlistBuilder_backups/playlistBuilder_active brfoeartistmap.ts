// 🎶 playlistBuilder_active_v4_ArtistEmotionRestore_Nov1_2025.ts
// -----------------------------------------------------------------------------
// ✅ Artist Emotion Restore — brings back the “soul layer” (Nov 1, 2025)
// ✅ Adaptive EV: blends Current→Desired mood targets (transition slope)
// ✅ Artist Baselines (core set ~25+) + Genre fallback when artist unknown
// ✅ Weighted blending: 70% artist/genre baseline + 30% track metadata
// ✅ Keeps Oct 31 normalization (fetch + GENRE_MAP) and remix flow
// ✅ Loosened mood gate (don’t reject early; score then sort)
// ✅ Discovery controls genre radius + valenceFlex (strict/related/open)
// ✅ Duration trim by total runtime (seconds) + duplicate-safe remix
// -----------------------------------------------------------------------------

/** Types kept loose to align with existing app usage */
type Journey = Record<string, any>;
type Track = {
  title?: string;
  artist?: string;
  album?: string;
  genre?: string;
  mood?: string;
  duration?: number;     // seconds
  valence?: number;      // 0–100
  energy?: number;       // 0–100
  [key: string]: any;
};

// ─────────────────────────────────────────────────────────────────────────────
// Discovery → Genre radius + mood flexibility
// ─────────────────────────────────────────────────────────────────────────────
function mapDiscoveryLevel(level: number) {
  if (level <= 40) return { genreScope: "strict" as const, valenceFlex: 0.10 };   // guided
  if (level <= 70) return { genreScope: "related" as const, valenceFlex: 0.25 };  // moderate
  return { genreScope: "open" as const, valenceFlex: 0.40 };                       // drift
}

// Normalize umbrella genres (runtime only — JSON is not rewritten)
const GENRE_MAP: Record<string, string> = {
  rock: "Rock",
  "classic rock": "Rock",
  hardrock: "Rock",
  "hard rock": "Rock",
  punk: "Rock",
  metal: "Rock",
  grunge: "Rock",
  "boogie rock": "Rock",
  "southern rock": "Rock",

  alt: "Alternative",
  "alt. rock": "Alternative",
  "alt rock": "Alternative",
  "alternative & punk": "Alternative",
  "adult alternative pop": "Alternative",
  indie: "Alternative",

  pop: "Pop",
  "easy listening": "Pop",
  "adult contemporary": "Pop",

  "hip-hop": "Hip-Hop",
  hiphop: "Hip-Hop",
  "hip hop": "Hip-Hop",
  rap: "Hip-Hop",
  rnb: "R&B",
  "r&b": "R&B",

  country: "Country",
  folk: "Folk",
  acoustic: "Folk",

  jazz: "Jazz",
  blues: "Blues",
  "jazz / blues": "Jazz / Blues",

  classical: "Classical",
  soundtrack: "Soundtrack",
  electronic: "Electronic",
  edm: "Electronic",
  dance: "Electronic",
  chill: "Ambient",
  ambient: "Ambient",
  reggae: "Reggae",
  "new age": "New Age",

  holiday: "Holiday",
  "books & spoken": "Spoken",
  audiobook: "Spoken",
  spoken: "Spoken",
  podcast: "Spoken",
  news: "Spoken",
};

function normalizeGenreTag(g: string = ""): string {
  const key = g.trim().toLowerCase();
  return GENRE_MAP[key] || g;
}

function normalizeSelectedGenres(selected: string[] = []): string[] {
  return selected.map((g) => normalizeGenreTag(g));
}

// Blocklist classes that should never appear in music journeys
const BLOCKED_GENRES_BASE = [
  // Seasonal / Holiday
  "holiday", "christmas", "xmas", "seasonal", "hanukkah",
  // Non-musical / Spoken
  "audiobook", "podcast", "spoken word", "spoken",
  "books", "book", "interview", "news", "talk",
].map((s) => s.toLowerCase());

function isBlocked(genresLower: string[]): boolean {
  return genresLower.some((g) => BLOCKED_GENRES_BASE.includes(g));
}

// ─────────────────────────────────────────────────────────────────────────────
// Artist baselines (core set) + Genre fallback
// Values ~0–100, represent “typical” vibe when track metadata is missing.
// You can extend this safely later (add more keys).
// ─────────────────────────────────────────────────────────────────────────────
type Baseline = { valence: number; energy: number; mood: string };

const ARTIST_BASELINES: Record<string, Baseline> = {
  // Rock / Alt
  "ozzy osbourne":           { valence: 60, energy: 80, mood: "Intense" },
  "metallica":               { valence: 55, energy: 85, mood: "Intense" },
  "ac/dc":                   { valence: 60, energy: 85, mood: "Energized" },
  "aerosmith":               { valence: 65, energy: 75, mood: "Energized" },
  "nirvana":                 { valence: 40, energy: 70, mood: "Gritty" },
  "radiohead":               { valence: 40, energy: 55, mood: "Reflective" },
  "u2":                      { valence: 60, energy: 65, mood: "Anthemic" },
  "new found glory":         { valence: 65, energy: 75, mood: "Upbeat" },
  "a new found glory":       { valence: 65, energy: 75, mood: "Upbeat" },

  // Pop
  "taylor swift":            { valence: 70, energy: 65, mood: "Upbeat" },
  "ed sheeran":              { valence: 65, energy: 55, mood: "Warm" },
  "adele":                   { valence: 40, energy: 45, mood: "Soulful" },
  "coldplay":                { valence: 45, energy: 55, mood: "Calm" },
  "the beatles":             { valence: 70, energy: 60, mood: "Bright" },

  // Country / Folk
  "carrie underwood":        { valence: 65, energy: 60, mood: "Confident" },
  "john mayer":              { valence: 55, energy: 50, mood: "Mellow" },
  "bob dylan":               { valence: 55, energy: 50, mood: "Reflective" },

  // Jazz / Blues
  "miles davis":             { valence: 45, energy: 50, mood: "Cool" },
  "louis armstrong":         { valence: 60, energy: 55, mood: "Warm" },
  "bb king":                 { valence: 45, energy: 55, mood: "Blues" },
  "norah jones":             { valence: 35, energy: 45, mood: "Peaceful" },

  // Electronic / Ambient
  "daft punk":               { valence: 70, energy: 75, mood: "Energized" },
  "aphex twin":              { valence: 45, energy: 60, mood: "Experimental" },
  "enya":                    { valence: 35, energy: 40, mood: "Calm" },

  // Reggae
  "bob marley":              { valence: 70, energy: 55, mood: "Positive" },

  // Classical / Score
  "ludwig van beethoven":    { valence: 40, energy: 65, mood: "Dramatic" },
  "hans zimmer":             { valence: 45, energy: 70, mood: "Cinematic" },
};

const GENRE_FALLBACKS: Record<string, Baseline> = {
  "Rock":        { valence: 65, energy: 70, mood: "Energized" },
  "Alternative": { valence: 60, energy: 65, mood: "Alt" },
  "Pop":         { valence: 65, energy: 65, mood: "Upbeat" },
  "Hip-Hop":     { valence: 55, energy: 70, mood: "Rhythmic" },
  "R&B":         { valence: 55, energy: 60, mood: "Smooth" },
  "Country":     { valence: 55, energy: 55, mood: "Warm" },
  "Folk":        { valence: 45, energy: 45, mood: "Acoustic" },
  "Jazz":        { valence: 45, energy: 50, mood: "Cool" },
  "Blues":       { valence: 40, energy: 45, mood: "Blues" },
  "Jazz / Blues":{ valence: 43, energy: 48, mood: "Blue-Jazz" },
  "Classical":   { valence: 35, energy: 40, mood: "Orchestral" },
  "Electronic":  { valence: 65, energy: 70, mood: "Electronic" },
  "Ambient":     { valence: 30, energy: 35, mood: "Ambient" },
  "New Age":     { valence: 35, energy: 40, mood: "New Age" },
  "Reggae":      { valence: 65, energy: 55, mood: "Reggae" },
  "Soundtrack":  { valence: 50, energy: 50, mood: "Score" },
  "Unknown":     { valence: 50, energy: 50, mood: "Neutral" },
};

function getArtistDefaults(artist?: string, genre?: string): Baseline {
  const a = (artist || "").toLowerCase().trim();
  if (a && ARTIST_BASELINES[a]) return ARTIST_BASELINES[a];

  const g = normalizeGenreTag(genre || "Unknown");
  return GENRE_FALLBACKS[g] || GENRE_FALLBACKS["Unknown"];
}

// Weighted blend (70% artist/genre baseline, 30% track metadata if present)
function blendWithTrackData(base: Baseline, t: Track) {
  const hasV = typeof t.valence === "number";
  const hasE = typeof t.energy === "number";

  const v = hasV ? Math.round(0.7 * base.valence + 0.3 * (t.valence as number)) : base.valence;
  const e = hasE ? Math.round(0.7 * base.energy  + 0.3 * (t.energy  as number)) : base.energy;

  return { valence: v, energy: e };
}

// ─────────────────────────────────────────────────────────────────────────────
// Mood baselines + adaptive blending (EV targets)
// ─────────────────────────────────────────────────────────────────────────────
function moodBaseline(m: string): number {
  const s = (m || "").toLowerCase();
  if (/tired|sleep|low battery/.test(s)) return 25;
  if (/calm|relax|peaceful|ambient|still waters|drifting/.test(s)) return 30;
  if (/sad|blue/.test(s)) return 35;
  if (/focused|locked in/.test(s)) return 50;
  if (/nostalgic|creative|idea/.test(s)) return 55;
  if (/happy|party|excited|energ|motivated|on a roll|full send/.test(s)) return 70;
  if (/angry|storm|frustrated/.test(s)) return 65;
  return 50;
}

/** Adaptive target: blend current→desired; nudge by environment/activity */
function getAdaptiveTargets(currentMood: string, desiredMood: string, environment: string, activity: string) {
  const cur = moodBaseline(currentMood);
  const des = moodBaseline(desiredMood);
  const alpha = 0.7; // favor desired
  let base = (1 - alpha) * cur + alpha * des;

  // Environment nudges
  const env = environment.toLowerCase();
  const act = activity.toLowerCase();
  if (/gym|workout/.test(env)) base = Math.max(base, 65);
  if (/home|study|office/.test(env) && /focus|study/.test(act)) base = Math.min(base, 55);
  if (/drive|road|commute/.test(env)) base = Math.max(base, 55);

  // Activity nudges
  if (/relax|wind|meditat/.test(act)) base = Math.min(base, 40);
  if (/workout|run|train/.test(act)) base = Math.max(base, 70);
  if (/creative|idea|write|design/.test(act)) base = Math.min(Math.max(base, 45), 60);

  return { targetValence: base, targetEnergy: base };
}

// ─────────────────────────────────────────────────────────────────────────────
// Core: Build Playlist
// ─────────────────────────────────────────────────────────────────────────────
export async function buildPlaylist(journey: Journey) {
  console.group("🎶 DeepWavz Playlist Builder — Artist Emotion Restore (Nov1_2025)");
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,           // minutes
    discovery = 50,          // 0–100
    selectedGenres = [],
    sourceMode = "local",    // "local" | "streaming" mock
  } = journey;

  console.log("🌊 Inputs →", { currentMood, desiredMood, environment, activity, duration, discovery, selectedGenres });

  try {
    // Streaming mock (unchanged)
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
      console.log("🎧 buildPlaylist(): Using streaming mock data");
      console.groupEnd();
      return mock;
    }

    // 1) Load local library
    console.log("📀 buildPlaylist(): Using localMusicLibrary.json");
    const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
    const library: Track[] = await res.json();

    // 2) Normalize genres in-memory
    const normalized: Track[] = library.map((t) => {
      const parts = String(t.genre || "")
        .split(/[;,|]/)
        .map((g) => normalizeGenreTag(g));
      const primary = parts[0] || t.genre || "Unknown";
      return { ...t, genre: primary };
    });

    console.log(
      "%c✅ Normalized unique genres:",
      "color: cyan; font-weight: bold;",
      [...new Set(normalized.map((t) => t.genre || "Unknown"))]
    );

    // 3) Discovery mapping (radius + valence flexibility)
    const { genreScope, valenceFlex } = mapDiscoveryLevel(discovery);
    console.log(`🧭 Discovery ${discovery}% → ${genreScope} mode (valence ±${Math.round(valenceFlex * 100)}%)`);

    // 4) Blocklist + discovery genre matching (NO early mood rejection)
    const selectedNorm = normalizeSelectedGenres(selectedGenres);
    const filteredA = normalized.filter((t) => {
      const raw = String(t.genre || "");
      const tokensLower = raw.split(/[;,|]/).map((x) => x.trim().toLowerCase());
      if (isBlocked(tokensLower)) return false;

      // Genre scope matching
      if (selectedNorm.length === 0) return true;
      const gLower = raw.toLowerCase();
      if (genreScope === "strict") {
        return selectedNorm.includes(normalizeGenreTag(raw));
      }
      // related/open: loose prefix containment
      return selectedNorm.some((s) => gLower.includes(s.toLowerCase().slice(0, 4)));
    });

    console.log(`📊 Post-filter (blocklist + genre scope): ${filteredA.length} tracks`);

    // 5) EV scoring — adaptive blend + artist/genre baselines
    const { targetValence, targetEnergy } = getAdaptiveTargets(currentMood, desiredMood, environment, activity);
    console.log(`🌀 Adaptive EV → targets val=${Math.round(targetValence)} eng=${Math.round(targetEnergy)} (from "${currentMood}" → "${desiredMood}")`);

    const scored = filteredA.map((t) => {
      const base = getArtistDefaults(t.artist, t.genre);
      const seeded = blendWithTrackData(base, t); // 70% baseline + 30% track
      const v = seeded.valence;
      const e = seeded.energy;

      // Soft mood-tag bonus: if tag hints at direction, add small boost
      const moodTag = (t.mood || "").toString().toLowerCase();
      const tagHintsDesired = moodTag && desiredMood.toLowerCase().includes(moodTag);
      const tagHintsCurrent = moodTag && currentMood.toLowerCase().includes(moodTag);

      // Tolerances: valence flexible with discovery; energy slightly tighter
      const dv = Math.abs(v - targetValence) * (1 + valenceFlex);
      const de = Math.abs(e - targetEnergy) * 0.50;

      let moodFit = Math.max(0, Math.min(100, 100 - (dv + de)));
      if (tagHintsDesired) moodFit += 3;   // gentle nudge, not a gate
      else if (tagHintsCurrent) moodFit += 1;

      return { ...t, valence: v, energy: e, moodFit, _baseline: base.mood };
    });

    // 6) Sort by moodFit (desc)
    const sorted = scored.sort((a, b) => (b.moodFit ?? 0) - (a.moodFit ?? 0));
    console.log(
      `🎚️ EV scoring active → top sample:`,
      sorted.slice(0, 3).map(t => ({
        title: t.title, artist: t.artist, genre: t.genre,
        moodFit: Math.round(t.moodFit), base: t._baseline, v: t.valence, e: t.energy
      }))
    );

    // 7) Discovery factor gates pool breadth BEFORE duration trim
    const discoveryFactor = Math.min(1, Math.max(0, discovery / 100));
    const discoveryLimit = Math.max(10, Math.floor(sorted.length * (discoveryFactor || 0.5)));
    let pool = sorted.slice(0, discoveryLimit);
    console.log(`🧪 Discovery pool → ${pool.length}/${sorted.length} (factor=${discoveryFactor})`);

    // 8) Duration trim by total runtime (seconds). Assume 180s if missing.
    const MAX_SECONDS = Math.max(60, Math.floor(duration) * 60);
    let total = 0;
    const trimmed: Track[] = [];
    for (const t of pool) {
      const sec = (typeof t.duration === "number" && t.duration! > 0) ? t.duration! : 180;
      if (total + sec > MAX_SECONDS && trimmed.length > 0) break;
      trimmed.push(t);
      total += sec;
    }

    console.log(`⏱ Duration cap → target ${duration}m ≈ ${Math.round(MAX_SECONDS/60)}m, result tracks=${trimmed.length}, total≈${Math.round(total/60)}m`);
    console.groupEnd();
    return trimmed;
  } catch (err) {
    console.error("❌ Playlist Builder Error:", err);
    console.groupEnd();
    return [];
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Remix: replace rejected indices with fresh EV-scored candidates
// ─────────────────────────────────────────────────────────────────────────────
export async function remixRejectedTracks(
  journey: Journey,
  prevTracks: Track[],
  rejectedIndices: number[]
) {
  console.group("🔁 Remix Cycle — Artist Emotion Restore v4");
  console.log("Rejected indices:", rejectedIndices);

  try {
    const fresh = await buildPlaylist(journey);
    console.log("🎶 Fresh pool:", fresh.map((f) => f.title));

    const previouslyUsed = new Set(
      prevTracks.map((t) => (t.title || "").toLowerCase())
    );

    // Prefer unique titles for replacements
    const uniqueFresh = fresh.filter(
      (t) => !previouslyUsed.has((t.title || "").toLowerCase())
    );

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
        console.log(`🎵 Replaced [${idx}] → ${replacement.title}`);
        replacementsMade++;
      } else {
        console.warn(`⚠️ No unique replacement found for [${idx}]`);
      }
    }

    if (replacementsMade === 0 && typeof window !== "undefined") {
      const msg =
        "🚫 No unique replacements available — try increasing Discovery % or adding more genres.";
      console.warn(msg);
      window.dispatchEvent(
        new CustomEvent("harborwavz:remixNotice", { detail: { message: msg } })
      );
    }

    console.log(`🪄 Remix done → ${replacementsMade} replacements`);
    console.groupEnd();
    return remixed;
  } catch (err) {
    console.error("❌ Remix error:", err);
    console.groupEnd();
    return prevTracks;
  }
}
