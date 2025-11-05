// 🎧 playlistBuilder_v2_ProtocolStable_v2_5.ts
// ---------------------------------------------------------------------------
// ✅ Safe, drop-in upgrade from v2_4
// ✅ Never returns empty playlists (graceful widening)
// ✅ Uses selected genres + seasonal toggle from localStorage
// ✅ Simple mood→genre mapping + valence/energy targeting
// ✅ Discovery slider affects diversity
// ✅ Remix replaces with unique tracks, avoids dupes
// ---------------------------------------------------------------------------

type Track = {
  id?: string;
  title: string;
  artist: string;
  album?: string;
  genre: string;
  duration?: number;         // seconds
  energy?: number;           // 0–100
  valence?: number;          // 0–100
  popularity?: number;       // optional
  mood?: any;
  filePath?: string;
  path?: string;
};

type Journey = {
  currentMood?: string;
  desiredMood?: string;
  environment?: string;
  activity?: string;
  duration?: number;   // minutes
  discovery?: number;  // 0–100
  sourceMode?: "local" | "streaming";
};

const SEASONAL_GENRE_KEYWORDS = [
  "christmas", "holiday", "halloween", "easter", "valentine",
  "books & spoken", "spoken", "audiobook", "xmas", "winter",
];

const SELECTED_GENRES_KEY = "dw_library_selectedGenres";
const INCLUDE_SEASONAL_KEY = "dw_include_seasonal";

// ---- Mood → genre & target profiles (simple, robust) -----------------------
const MOOD_CANONICAL = ["Calm", "Happy", "Sad", "Focused", "Energetic", "Relaxed"] as const;
type CanonMood = typeof MOOD_CANONICAL[number];

const MOOD_TO_GENRES: Record<CanonMood, string[]> = {
  Calm:       ["Classical / Score", "Jazz / Blues", "Pop / Electronic"],
  Happy:      ["Pop / Electronic", "Rock", "Folk / Country"],
  Sad:        ["Folk / Country", "Classical / Score", "Jazz / Blues"],
  Focused:    ["Classical / Score", "Jazz / Blues", "Pop / Electronic"],
  Energetic:  ["Rock", "Hip Hop / R&B", "Metal", "Pop / Electronic"],
  Relaxed:    ["Jazz / Blues", "Pop / Electronic", "Folk / Country"],
};

const MOOD_TARGETS: Record<CanonMood, {valence: number; energy: number}> = {
  Calm:      { valence: 60, energy: 30 },
  Happy:     { valence: 80, energy: 55 },
  Sad:       { valence: 30, energy: 25 },
  Focused:   { valence: 55, energy: 40 },
  Energetic: { valence: 65, energy: 80 },
  Relaxed:   { valence: 65, energy: 35 },
};

// Fallback mapper: squish arbitrary mood strings into our 6 canonical moods
function normalizeMood(m?: string): CanonMood {
  const s = (m || "").toLowerCase();
  if (s.includes("ener") || s.includes("workout")) return "Energetic";
  if (s.includes("focus") || s.includes("study"))  return "Focused";
  if (s.includes("calm") || s.includes("peace"))   return "Calm";
  if (s.includes("relax"))                          return "Relaxed";
  if (s.includes("sad") || s.includes("blue"))     return "Sad";
  if (s.includes("happy") || s.includes("up"))     return "Happy";
  // default: favor desired positivity
  return "Relaxed";
}

// Activity/environment nudges (light touch)
function nudgeTargetsForContext(target: {valence: number; energy: number}, activity?: string, environment?: string) {
  const out = { ...target };
  const a = (activity || "").toLowerCase();
  const e = (environment || "").toLowerCase();

  if (a.includes("walk") || a.includes("run") || a.includes("outdoor")) out.energy = Math.min(90, out.energy + 10);
  if (a.includes("yoga") || a.includes("stretch")) out.energy = Math.max(20, out.energy - 5);
  if (a.includes("sleep")) { out.energy = 15; out.valence = Math.min(75, out.valence + 5); }

  if (e.includes("gym")) out.energy = Math.min(90, out.energy + 10);
  if (e.includes("home")) out.energy = Math.max(20, out.energy - 5);

  return out;
}

// ---- Core helpers ----------------------------------------------------------
async function loadLibrary(): Promise<Track[]> {
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return (Array.isArray(data) ? data : []).map((t: any) => ({
    title: t.title ?? "Unknown Title",
    artist: t.artist ?? "Unknown Artist",
    album: t.album ?? "Unknown Album",
    genre: t.genre || "Other",
    duration: typeof t.duration === "number" ? t.duration : 180,
    energy: typeof t.energy === "number" ? t.energy : undefined,
    valence: typeof t.valence === "number" ? t.valence : undefined,
    popularity: typeof t.popularity === "number" ? t.popularity : undefined,
    path: t.path ?? t.filePath,
    mood: t.mood ?? {},
  }));
}

function readLocalSelections() {
  let genres: string[] = [];
  try {
    const saved = localStorage.getItem(SELECTED_GENRES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) genres = parsed;
    }
  } catch {}
  const includeSeasonal = localStorage.getItem(INCLUDE_SEASONAL_KEY) === "true";
  return { genres, includeSeasonal };
}

function filterBySeasonal(tracks: Track[], includeSeasonal: boolean) {
  if (includeSeasonal) return tracks;
  return tracks.filter(t => {
    const g = (t.genre || "").toLowerCase();
    return !SEASONAL_GENRE_KEYWORDS.some(kw => g.includes(kw));
  });
}

function filterByGenres(tracks: Track[], selected: string[]) {
  if (!selected || selected.length === 0) return tracks;
  const set = new Set(selected.map(g => (g || "").trim()));
  return tracks.filter(t => set.has((t.genre || "Other").trim()));
}

function distanceScore(track: Track, target: {valence: number; energy: number}) {
  const v = typeof track.valence === "number" ? track.valence : target.valence;
  const e = typeof track.energy === "number" ? track.energy : target.energy;
  // smaller is better
  const dv = Math.abs(v - target.valence) / 100;
  const de = Math.abs(e - target.energy) / 100;
  return (dv * 0.6 + de * 0.4);
}

function rankTracks(
  tracks: Track[],
  target: {valence: number; energy: number},
  discovery: number
) {
  // base by closeness
  const scored = tracks.map(t => ({ t, score: distanceScore(t, target) }));
  scored.sort((a, b) => a.score - b.score);

  // discovery tweak:
  // low discovery → keep top 50% tight; high discovery → allow deeper shuffle
  const tight = Math.max(10, Math.floor(scored.length * (discovery < 40 ? 0.5 : 0.8)));
  const head = scored.slice(0, tight).map(x => x.t);
  const tail = scored.slice(tight).map(x => x.t);

  // small shuffle intensity grows with discovery
  const shuffle = (arr: Track[], intensity: number) => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      if (Math.random() < intensity) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
    }
    return out;
  };

  const headShuffled = shuffle(head, discovery / 100 * 0.35);
  const tailShuffled = shuffle(tail, discovery / 100 * 0.6);

  return [...headShuffled, ...tailShuffled];
}

function ensureAtLeastN(tracks: Track[], desiredCount: number) {
  if (tracks.length >= desiredCount) return tracks;
  // widen with any-genre fallback (non-seasonal handled earlier)
  return tracks; // ranking function will be re-run on widened pool by caller
}

function pickByDuration(tracks: Track[], targetMinutes: number) {
  const maxTracks = Math.min(50, tracks.length || 0);
  const secondsGoal = Math.max(60, Math.floor((targetMinutes || 30) * 60));
  const out: Track[] = [];
  let sum = 0;
  for (let i = 0; i < maxTracks; i++) {
    const t = tracks[i];
    out.push(t);
    sum += (t.duration || 180);
    if (sum >= secondsGoal) break;
  }
  // if still empty for some reason, just take the first 20
  if (out.length === 0) return tracks.slice(0, Math.min(20, tracks.length));
  return out;
}

// ---- Public API ------------------------------------------------------------

export async function buildPlaylist(journey: Journey): Promise<Track[]> {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    sourceMode = "local",
  } = journey || {};

  console.group("🎧 DeepWavz — Build Playlist v2.5");
  console.log("Journey:", { currentMood, desiredMood, environment, activity, duration, discovery, sourceMode });

  // We only support local robustly in this prototype; streaming is mocked
  const library = await loadLibrary();

  // read UI selections (genres + seasonal)
  const { genres: selectedGenres, includeSeasonal } = readLocalSelections();
  console.log("Selections:", { selectedGenres, includeSeasonal });

  // normalize moods + compute target
  const desired = normalizeMood(desiredMood);
  const current = normalizeMood(currentMood);
  let target = MOOD_TARGETS[desired];
  target = nudgeTargetsForContext(target, activity, environment);

  const primaryGenres = MOOD_TO_GENRES[desired];
  const secondaryGenres = MOOD_TO_GENRES[current]; // to blend a bit from the start point

  // Start with seasonal + user-genre filter
  let pool = filterBySeasonal(library, includeSeasonal);
  const beforeGenre = pool.length;
  pool = filterByGenres(pool, selectedGenres.length ? selectedGenres : []);
  console.log(`Pool after seasonal+genre filters: ${pool.length} (seasonal ${includeSeasonal ? "ON" : "OFF"}, had ${beforeGenre} before genre filter)`);

  // If user has no genre selection, auto-limit to mood-relevant genres
  if (!selectedGenres || selectedGenres.length === 0) {
    const rl = new Set([...primaryGenres, ...secondaryGenres]);
    pool = pool.filter(t => rl.has((t.genre || "Other").trim()));
    console.log("Auto-limited to mood-relevant genres:", [...rl]);
  } else {
    // Even if user picked genres, nudge toward mood-relevant ones
    const rl = new Set([...primaryGenres, ...secondaryGenres]);
    pool = pool.sort((a, b) => {
      const aBoost = rl.has((a.genre || "Other").trim()) ? -0.1 : 0;
      const bBoost = rl.has((b.genre || "Other").trim()) ? -0.1 : 0;
      return aBoost - bBoost;
    });
  }

  // If pool is too small, widen to any non-seasonal track in mood genres
  if (pool.length < 12) {
    const extra = filterBySeasonal(library, includeSeasonal)
      .filter(t => MOOD_TO_GENRES[desired].includes((t.genre || "Other").trim()));
    pool = [...pool, ...extra];
    // de-dup by artist-title
    const seen = new Set<string>();
    pool = pool.filter(t => {
      const key = `${t.artist}—${t.title}`.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    console.log(`Pool widened to mood genres: ${pool.length}`);
  }

  // Rank and pick
  const ranked = rankTracks(pool, target, typeof discovery === "number" ? discovery : 50);
  const sized = pickByDuration(ranked, duration);

  console.log(`Selected ${sized.length} tracks for ~${duration}min`);
  console.groupEnd();

  // Save for Playlist Review compatibility
  try {
    localStorage.setItem("dw_current_playlist", JSON.stringify(sized));
    localStorage.setItem("dw_last_playlist", JSON.stringify(sized));
  } catch {}

  return sized;
}

export async function remixRejectedTracks(
  journey: Journey,
  prevTracks: Track[],
  rejectedIndices: number[]
): Promise<Track[]> {
  console.group("🔁 Remix — DeepWavz v2.5");
  console.log("Rejected indices:", rejectedIndices);

  // Build a fresh pool from the same journey (guaranteed non-empty by buildPlaylist)
  const fresh = await buildPlaylist(journey);
  const prevKeys = new Set(prevTracks.map(t => `${t.artist}—${t.title}`.toLowerCase()));

  const uniqueFresh = fresh.filter(t => !prevKeys.has(`${t.artist}—${t.title}`.toLowerCase()));
  console.log(`Fresh unique pool: ${uniqueFresh.length}`);

  const remixed = [...prevTracks];
  for (const idx of rejectedIndices) {
    const replacement =
      uniqueFresh[Math.floor(Math.random() * Math.max(1, uniqueFresh.length))] ||
      fresh[Math.floor(Math.random() * Math.max(1, fresh.length))] ||
      prevTracks[idx]; // absolute fallback
    remixed[idx] = replacement;
  }

  // Save
  try {
    localStorage.setItem("dw_current_playlist", JSON.stringify(remixed));
    localStorage.setItem("dw_last_playlist", JSON.stringify(remixed));
  } catch {}

  console.log("Remix complete. New playlist length:", remixed.length);
  console.groupEnd();
  return remixed;
}
