// 🎶 playlistBuilder_active_v4_EmotionReintegration_Nov1_2025.ts
// -----------------------------------------------------------------------------
// ✅ Production Candidate Build — Reintegration of Emotional Engine (Nov 1, 2025)
// ✅ Keeps Oct 31 Normalize foundation (fetch + GENRE_MAP normalization)
// ✅ Restores EV (Energy/Valence) mood scoring + Environment/Activity hooks
// ✅ Discovery controls genre radius (strict/related/open) + valenceFlex
// ✅ Blocklist for Holiday/Spoken content
// ✅ Duration trim by total runtime (seconds), not rough track count
// ✅ Remix flow preserved with duplicate prevention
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
// Environment / Activity modifiers (lightweight hooks; expand as desired)
// ─────────────────────────────────────────────────────────────────────────────
function getMoodTargets(desiredMood: string, environment: string, activity: string) {
  // Base desired target (0–100). Expand mapping as needed using your mood set.
  let base =
    /calm|relax|peaceful|ambient/i.test(desiredMood) ? 30 :
    /tired|sleep|low battery/i.test(desiredMood)     ? 25 :
    /happy|party|excited|energ/i.test(desiredMood)   ? 70 :
    /focused|locked in/i.test(desiredMood)           ? 50 :
    /sad|blue/i.test(desiredMood)                    ? 35 :
    50;

  // Environment nudges
  if (/gym|workout/i.test(environment)) base = Math.max(base, 65);
  if (/home|study|office/i.test(environment) && /focus|study/i.test(activity)) base = Math.min(base, 55);
  if (/drive|road|commute/i.test(environment)) base = Math.max(base, 55);

  // Activity nudges
  if (/relax|wind|meditat/i.test(activity)) base = Math.min(base, 40);
  if (/workout|run|train/i.test(activity)) base = Math.max(base, 70);
  if (/creative|idea|write|design/i.test(activity)) base = Math.min(Math.max(base, 45), 60);

  // We’ll use the same target for energy & valence, weighted differently in scoring
  return { targetValence: base, targetEnergy: base };
}


// ─────────────────────────────────────────────────────────────────────────────
// Core: Build Playlist
// ─────────────────────────────────────────────────────────────────────────────
export async function buildPlaylist(journey: Journey) {
  console.group("🎶 DeepWavz Playlist Builder — Emotion Reintegration (Nov1_2025)");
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
    // Streaming mock preserved for parity with older builds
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
      // Some libraries store multiple tags separated by punctuation; normalize each
      const parts =
        String(t.genre || "")
          .split(/[;,|]/)
          .map((g) => normalizeGenreTag(g));

      // If no tag survived, fall back to original value (or "Unknown")
      const primary = parts[0] || t.genre || "Unknown";

      return { ...t, genre: primary };
    });

    // Debug: list the umbrella set you’re actually using
    console.log("%c✅ Normalized unique genres:", "color: cyan; font-weight: bold;",
      [...new Set(normalized.map((t) => t.genre || "Unknown"))]);

    // 3) Discovery mapping (radius + valence flexibility)
    const { genreScope, valenceFlex } = mapDiscoveryLevel(discovery);
    console.log(`🧭 Discovery ${discovery}% → ${genreScope} mode (valence ±${Math.round(valenceFlex * 100)}%)`);

    // 4) Light blocklist + discovery genre matching + mood tag acceptance
    const selectedNorm = normalizeSelectedGenres(selectedGenres);
    const filteredA = normalized.filter((t) => {
      const raw = String(t.genre || "");
      const gLower = raw.toLowerCase();

      // Blocklist quick exit (check lowered raw tokens too)
      const tokensLower = raw.split(/[;,|]/).map((x) => x.trim().toLowerCase());
      if (isBlocked(tokensLower)) return false;

      // Genre scope matching
      let matchesGenre = true;
      if (selectedNorm.length > 0) {
        if (genreScope === "strict") {
          matchesGenre = selectedNorm.includes(normalizeGenreTag(raw));
        } else {
          // related/open: loose prefix containment
          matchesGenre = selectedNorm.some((s) => gLower.includes(s.toLowerCase().slice(0, 4)));
        }
      }

      // Optional mood tag pass-through (keep if tag absent)
      const moodTag = (t.mood || "").toString().toLowerCase();
      const matchesMoodTag =
        !moodTag || [currentMood, desiredMood].some((m) => moodTag === String(m).toLowerCase());

      return matchesGenre && matchesMoodTag;
    });

    console.log(`📊 Post-filter (blocklist + genre scope + mood tag): ${filteredA.length} tracks`);

    // 5) EV scoring based on journey (DeepWavz “brain”)
    const { targetValence, targetEnergy } = getMoodTargets(desiredMood, environment, activity);

    const scored = filteredA.map((t) => {
      // Use track values if present; otherwise fallback to mid-range random to avoid hard exclusion
      const v = typeof t.valence === "number" ? t.valence! : 50 + (Math.random() * 20 - 10);
      const e = typeof t.energy === "number"  ? t.energy!  : 50 + (Math.random() * 20 - 10);

      // Score: keep valence flexible with discovery, energy a bit tighter (weight 0.5)
      const dv = Math.abs(v - targetValence) * (1 + valenceFlex);
      const de = Math.abs(e - targetEnergy) * 0.50;

      // Higher is better; clamp 0–100
      const moodFit = Math.max(0, Math.min(100, 100 - (dv + de)));
      return { ...t, valence: v, energy: e, moodFit };
    });

    // 6) Sort by moodFit (desc)
    const sorted = scored.sort((a, b) => (b.moodFit ?? 0) - (a.moodFit ?? 0));
    console.log(`🎚️ EV scoring active → top sample:`, sorted.slice(0, 3).map(t => ({
      title: t.title, artist: t.artist, genre: t.genre, moodFit: Math.round(t.moodFit)
    })));

    // 7) Discovery factor also gates pool breadth BEFORE duration trim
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
  console.group("🔁 Remix Cycle — Emotion Reintegration v4");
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
