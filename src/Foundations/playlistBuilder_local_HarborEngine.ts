// 🎶 playlistBuilder_local_HarborEngine.ts
// -----------------------------------------------------------------------------
// DeepWavz · Harbor Engine — Local Library Playlist Builder
// Local-only version (no Spotify fields, no streaming mode).
// Built from the SlopeEngine / DiscoveryCurve lineage, upgraded with:
//   • 9-emotion map + intensity-aware valence/energy targets
//   • Emotional arc generator (start → end interpolation)
//   • Fuzzy matching using F1/F2 bands (hybrid model)
//   • Age-aware popularity floors
//   • Rule-of-three artist constraints + spacing
//   • Dry Dock (artist + track)
//   • Discovery injection that can override favorites
//   • AI Oversight: goal text + self-assessment summary
//   • Rich reasoning object per track + diagnostics
//
// 🔐 Huber Protocol — Non-destructive:
//   • New file; does not modify existing builders
//   • No Spotify dependencies; safe for pure-local builds
// -----------------------------------------------------------------------------

// Basic track shape for the local JSON library
export interface HarborTrack {
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  duration?: number; // seconds (optional)
  mood?: string;
  energy?: number; // 0–1 (or 0–100 before normalization)
  valence?: number; // 0–1 (or 0–100 before normalization)
  popularity?: number; // 0–100 (optional)
  playable?: boolean;
  filePath?: string;
  bpm?: number;
  [key: string]: any;
}

export interface HarborJourney {
  currentMood?: string;
  desiredMood?: string;
  currentIntensity?: number;  // 0–1
  desiredIntensity?: number;  // 0–1
  duration?: number;          // minutes
  discovery?: number;         // 0–100
  selectedGenres?: string[];
  selectedArtists?: string[];
  selectedTracks?: string[];
  dryDockArtists?: string[];
  dryDockTracks?: { title?: string; artist?: string }[];
  age?: number | string | null;
  gender?: string | null;
  // For remix / local-only:
  existingPlaylist?: HarborTrack[];
  [key: string]: any;
}

export interface TrackScoreComponents {
  valenceFit: number;       // 0–100
  energyFit: number;        // 0–100
  genreFit: number;         // 0–100
  artistDiversity: number;  // 0–100
  popularity: number;       // 0–100
  ageBias: number;          // 0–100
  discoveryBoost: number;   // 0–100
}

export interface TrackDecision {
  index: number;                // position in final playlist
  track: HarborTrack;           // shallow copy
  score: number;                // final composite 0–100
  components: TrackScoreComponents;
  reasons: string[];            // human-readable bullet points
}

export interface HarborDiagnostic {
  totalLibrary: number;
  afterSeasonal: number;
  afterDryDock: number;
  afterUnion: number;
  afterEarlyReject: number;
  afterDiversityCap: number;
  afterRejectsLegacy: number;
  afterDryDockSafetyNet: number;
  afterPopularity: number;
  discoveryRatio: number;
  targetCount: number;
  artistCounts: Record<string, number>;
}

export interface HarborEngineResult {
  playlist: HarborTrack[];
  reasoning: TrackDecision[];
  moodArc: { valence: number; energy: number }[];
  aiSummary: string;
  diagnostic: HarborDiagnostic;
}

// ---------------------------------------------------------
// Utilities
// ---------------------------------------------------------

const normStr = (s: string | undefined | null) =>
  (s || "").toLowerCase().trim();

const trackKey = (t: HarborTrack) =>
  `${normStr(t.title)}-${normStr(t.artist)}`;

// Clamp helper
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// ---------------------------------------------------------
// 9-Emotion Valence + Energy Bands (F1/F2 hybrid)
// ---------------------------------------------------------

function valenceForMood(mood: string): number {
  const map: Record<string, number> = {
    // Legacy moods
    Neutral: 0.5,
    Calm: 0.35,
    Relaxed: 0.4,
    Sad: 0.2,
    Excited: 0.8,
    Inspired: 0.75,
    Angry: 0.15,
    Focused: 0.6,
    Motivated: 0.7,
    Peaceful: 0.45,
    Tired: 0.3,
    Grateful: 0.55,
    Romantic: 0.65,
    Nostalgic: 0.45,
    Creative: 0.7,
    Confident: 0.8,

    // DeepWavz 9-emotion midpoints (valence)
    "Echoes of Blue": 0.18,
    "Choppy Waters": 0.3,
    "Still Waters": 0.42,
    Sandprints: 0.46,
    "Heart in Stereo": 0.68,
    "Imagine Island": 0.62,
    "In the Zone": 0.68,
    "Full Sail": 0.82,
    "Storm Surge": 0.12,
  };
  return map[mood] ?? 0.5;
}

type EnergyBand = { f1: [number, number]; f2: [number, number] };

const ENERGY_BANDS: Record<string, EnergyBand> = {
  "Storm Surge": { f1: [0.66, 0.73], f2: [0.74, 0.82] },
  "Echoes of Blue": { f1: [0.22, 0.28], f2: [0.15, 0.22] },
  "Choppy Waters": { f1: [0.35, 0.42], f2: [0.30, 0.35] },
  "Still Waters": { f1: [0.18, 0.25], f2: [0.12, 0.18] },
  Sandprints: { f1: [0.28, 0.35], f2: [0.36, 0.42] },
  "Heart in Stereo": { f1: [0.45, 0.52], f2: [0.52, 0.58] },
  "Imagine Island": { f1: [0.50, 0.57], f2: [0.57, 0.63] },
  "In the Zone": { f1: [0.63, 0.70], f2: [0.70, 0.77] },
  "Full Sail": { f1: [0.78, 0.84], f2: [0.84, 0.9] },
};

function energyForMood(mood: string, intensity: number): number {
  const band = ENERGY_BANDS[mood];
  if (!band) return 0.5;

  const clamped = clamp01(intensity);
  const useF1 = clamped <= 0.5;
  const [min, max] = useF1 ? band.f1 : band.f2;

  // Local interpolation inside F1 or F2
  const local = useF1 ? clamped / 0.5 : (clamped - 0.5) / 0.5;
  const localClamped = clamp01(local);
  return min + (max - min) * localClamped;
}

// Let intensity slightly bend valence target around the base midpoint
function applyIntensityToValence(base: number, intensity: number): number {
  const span = 0.16; // ±0.08 max shift at extremes
  return clamp01(base + (clamp01(intensity) - 0.5) * span);
}

// ---------------------------------------------------------
// AI Oversight Goal + Self-Assessment
// ---------------------------------------------------------

function deriveAIGoal(journey: HarborJourney): string {
  const currentMood = journey.currentMood || "Neutral";
  const desiredMood = journey.desiredMood || "Calm";
  const discovery = typeof journey.discovery === "number" ? journey.discovery : 50;
  const duration = typeof journey.duration === "number" ? journey.duration : 30;
  const age =
    journey.age == null
      ? null
      : typeof journey.age === "number"
      ? journey.age
      : Number(journey.age);
  const genres = journey.selectedGenres?.length
    ? journey.selectedGenres.join(", ")
    : "any genre";
  const artists = journey.selectedArtists?.length
    ? journey.selectedArtists.join(", ")
    : "no specific artists";

  const discoveryTone =
    discovery >= 70
      ? "strong discovery focus"
      : discovery >= 40
      ? "balanced familiar + discovery"
      : "mostly familiar comfort tracks";

  const ageTone =
    age == null
      ? ""
      : age >= 45
      ? "emphasizing well-known, higher-popularity tracks for comfort and recall, "
      : "allowing a healthy amount of variety and emerging artists, ";

  return (
    `Goal: In ~${duration} minutes, guide the listener from **${currentMood}** → **${desiredMood}**, ` +
    `${ageTone}using genres [${genres}] and favorite artists [${artists}], with a ${discoveryTone}. ` +
    `Maintain a smooth emotional arc (valence + energy), avoid artist over-dominance, and ensure the final sequence ` +
    `feels intentional rather than random shuffling.`
  );
}

function buildSelfAssessment(
  journey: HarborJourney,
  playlist: HarborTrack[],
  moodArc: { valence: number; energy: number }[],
  diag: HarborDiagnostic
): string {
  if (!playlist.length) {
    return "AI Self-Assessment: No tracks were available after filters (dry dock, popularity, or discovery rules). Builder returned an empty playlist.";
  }

  const discovery = typeof journey.discovery === "number" ? journey.discovery : 50;
  const age =
    journey.age == null
      ? null
      : typeof journey.age === "number"
      ? journey.age
      : Number(journey.age);

  const avgValence =
    playlist.reduce((sum, t) => sum + (typeof t.valence === "number" ? t.valence : 0.5), 0) /
    playlist.length;
  const avgEnergy =
    playlist.reduce((sum, t) => sum + (typeof t.energy === "number" ? t.energy : 0.5), 0) /
    playlist.length;

  const distinctArtists = new Set(playlist.map((t) => normStr(t.artist))).size;
  const topArtistCount = Object.values(
    playlist.reduce<Record<string, number>>((acc, t) => {
      const k = normStr(t.artist || "Unknown");
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {})
  ).reduce((m, n) => Math.max(m, n), 0);

  const discoveryTarget =
    discovery >= 70 ? 0.6 : discovery >= 40 ? 0.4 : 0.15;

  const favoriteArtists = new Set(
    (journey.selectedArtists || []).map((a) => normStr(a))
  );
  const favoriteTracksCount = playlist.filter((t) =>
    favoriteArtists.has(normStr(t.artist))
  ).length;
  const favoriteRatio = favoriteTracksCount / playlist.length;
  const discoveryRatioAchieved = 1 - favoriteRatio;

  const smoothArc =
    moodArc.length > 1
      ? (() => {
          let sign: number | null = null;
          let breaks = 0;
          for (let i = 1; i < moodArc.length; i++) {
            const diff = moodArc[i].valence - moodArc[i - 1].valence;
            if (Math.abs(diff) < 0.01) continue;
            const s = diff > 0 ? 1 : -1;
            if (sign === null) sign = s;
            else if (s !== sign) breaks++;
          }
          return breaks <= 1;
        })()
      : true;

  const bullets: string[] = [];

  bullets.push(
    `• Emotional arc: average valence=${avgValence.toFixed(
      2
    )}, average energy=${avgEnergy.toFixed(2)}; arc smooth=${smoothArc ? "yes" : "no (minor zig-zags)"}`
  );
  bullets.push(
    `• Discovery: target discovery share≈${Math.round(
      discoveryTarget * 100
    )}%, achieved≈${Math.round(discoveryRatioAchieved * 100)}% (non-favorite artists).`
  );
  bullets.push(
    `• Artist balance: ${distinctArtists} distinct artists across ${
      playlist.length
    } tracks, max per artist=${topArtistCount} (goal ≤ 3).`
  );

  if (age != null) {
    bullets.push(
      `• Age-awareness: listener age≈${age}, applied a ${
        age >= 45 ? "higher" : "moderate"
      } popularity floor; see diagnostic.afterPopularity=${diag.afterPopularity}`
    );
  }

  bullets.push(
    `• Filters: library=${diag.totalLibrary}, after seasonal=${diag.afterSeasonal}, after dry-dock master=${diag.afterDryDock}, after popularity=${diag.afterPopularity}, final=${playlist.length}.`
  );

  return "AI Self-Assessment:\n" + bullets.join("\n");
}

// ---------------------------------------------------------
// Popularity & Age Floor
// ---------------------------------------------------------

function getPopularityLocal(t: HarborTrack): number {
  if (typeof t.popularity === "number") return t.popularity;
  // Default for local library: “good but not max”
  return 80;
}

function computeAgeDiscoveryFloor(age: number | null, discovery: number): number {
  let minPop = 0;

  if (age != null && !Number.isNaN(age) && age >= 40) {
    minPop = Math.max(minPop, 70);
  }

  if (discovery < 50) {
    minPop = Math.max(minPop, 75);
  } else {
    minPop = Math.max(minPop, 60);
  }

  return minPop;
}

// ---------------------------------------------------------
// Main Builder
// ---------------------------------------------------------

export async function buildPlaylist_local_HarborEngine(
  journey: HarborJourney,
  opts: { rejectedTracks?: string[]; remixMode?: boolean } = {}
): Promise<HarborEngineResult> {
  console.group("🌊 Harbor Engine — Local Library Builder (DeepWavz)");

  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    duration = 30,
    discovery = 50,
    selectedGenres = [],
    selectedArtists = [],
    selectedTracks = [],
    dryDockArtists = [],
    dryDockTracks = [],
  } = journey;

  const age =
    journey.age == null
      ? null
      : typeof journey.age === "number"
      ? journey.age
      : Number(journey.age);

  let { rejectedTracks = [], remixMode = false } = opts;
  if (rejectedTracks.length > 0 && !remixMode) remixMode = true;

  // Load local library
  const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
  let library: HarborTrack[] = await res.json();
  const totalLibrary = library.length;
  console.log("Library loaded:", totalLibrary, "tracks");

  // Normalize energy/valence 0–100 → 0–1 if needed
  let normalizedCount = 0;
  library.forEach((t) => {
    if (typeof t.energy === "number" && t.energy > 1) {
      t.energy = t.energy / 100;
      normalizedCount++;
    }
    if (typeof t.valence === "number" && t.valence > 1) {
      t.valence = t.valence / 100;
      normalizedCount++;
    }
  });
  if (normalizedCount > 0) {
    console.log(
      `⚙️ Normalized ${normalizedCount} energy/valence entries (0–100 → 0–1)`
    );
  }

  // Seasonal & dry content filtering
  const dryDockWords = ["spoken word", "audiobook", "podcast"];
  const seasonalKeywords = [
    "christmas",
    "holiday",
    "xmas",
    "sleigh",
    "noel",
    "santa",
    "yuletide",
    "holly",
  ];

  const isSeasonalAllowed = selectedGenres.some((g) =>
    ["seasonal", "holiday", "christmas"].includes(normStr(g))
  );

  let pool = library.filter((t) => {
    const fields = [t.genre || "", t.title || "", t.artist || "", t.album || ""]
      .join(" ")
      .toLowerCase();

    if (dryDockWords.some((bad) => fields.includes(bad))) return false;
    if (!isSeasonalAllowed && seasonalKeywords.some((kw) => fields.includes(kw)))
      return false;
    return true;
  });

  const afterSeasonal = pool.length;
  if (!isSeasonalAllowed) {
    console.log(
      "Seasonal exclusion active:",
      totalLibrary - afterSeasonal,
      "holiday tracks removed"
    );
  }

  // Master Dry Dock (artist + track)
  if (dryDockArtists.length > 0 || dryDockTracks.length > 0) {
    const dockedArtistSet = new Set(dryDockArtists.map((a) => normStr(a)));

    const dockedTrackSet = new Set(
      dryDockTracks.map((t) =>
        `${normStr(t.title)}-${normStr(t.artist)}`
      )
    );

    pool = pool.filter((t) => {
      const artistKey = normStr(t.artist);
      const tk = trackKey(t);
      return !dockedArtistSet.has(artistKey) && !dockedTrackSet.has(tk);
    });
  }

  const afterDryDock = pool.length;
  console.log("🚢 Master Dry Dock →", afterDryDock, "tracks remain");

  // UNION FILTER (artists / genres / specific tracks)
  let unionMatches: HarborTrack[] = [];

  if (selectedArtists.length > 0) {
    const matches = pool.filter((t) =>
      selectedArtists.some((a) => normStr(t.artist).includes(normStr(a)))
    );
    unionMatches = unionMatches.concat(matches);
  }

  if (selectedGenres.length > 0) {
    const matches = pool.filter((t) =>
      selectedGenres.some((g) => normStr(t.genre).includes(normStr(g)))
    );
    unionMatches = unionMatches.concat(matches);
  }

  if (selectedTracks.length > 0) {
    const matches = pool.filter((t) =>
      selectedTracks.some((st) => normStr(t.title).includes(normStr(st)))
    );
    unionMatches = unionMatches.concat(matches);
  }

  if (
    selectedTracks.length === 0 &&
    selectedArtists.length === 0 &&
    selectedGenres.length === 0
  ) {
    unionMatches = [...pool];
    console.log("No selections, using full pool:", unionMatches.length);
  }

  // Deduplicate union
  unionMatches = Array.from(
    new Map(unionMatches.map((t) => [trackKey(t), t])).values()
  );
  const afterUnion = unionMatches.length;
  console.log("Union pool:", afterUnion, "unique tracks");

  let usable = unionMatches;

  // HARD early reject by id + filePath
  if (rejectedTracks.length > 0) {
    const rejectSet = new Set(
      rejectedTracks.map((r) => normStr(String(r)))
    );
    const beforeHard = usable.length;

    usable = usable.filter((t) => {
      const id = trackKey(t);
      const fp = normStr(t.filePath);
      if (rejectSet.has(id)) return false;
      if (fp && rejectSet.has(fp)) return false;
      return true;
    });

    console.log(
      "🛑 HARD early reject (id+filePath) →",
      beforeHard,
      "→",
      usable.length,
      "tracks"
    );
  }

  const afterEarlyReject = usable.length;

  // Lightweight diversity cap: at most 1 track per artist in the early pool
  {
    const diversity: HarborTrack[] = [];
    const seen = new Set<string>();
    for (const tr of usable) {
      const a = normStr(tr.artist);
      if (!seen.has(a)) {
        diversity.push(tr);
        seen.add(a);
      }
    }
    usable = diversity;
    console.log("🎛️ Diversity-first cap →", usable.length, "tracks");
  }

  const afterDiversityCap = usable.length;

  // Legacy rejected filter (substring-based)
  if (rejectedTracks.length > 0) {
    const beforeRej = usable.length;
    usable = usable.filter((t) => {
      const id = trackKey(t);
      return !rejectedTracks.some((r) => {
        const n = normStr(String(r));
        return id.includes(n) || n.includes(id);
      });
    });
    console.log("Excluded rejected:", beforeRej, "→", usable.length);
  }

  const afterRejectsLegacy = usable.length;

  // Second Dry Dock safety net
  if (dryDockArtists.length > 0) {
    const dockedArtistSet = new Set(dryDockArtists.map((a) => normStr(a)));
    usable = usable.filter((t) => !dockedArtistSet.has(normStr(t.artist)));
  }
  if (dryDockTracks.length > 0) {
    const dockedTrackSet = new Set(
      dryDockTracks.map((t) =>
        `${normStr(t.title)}-${normStr(t.artist)}`
      )
    );
    usable = usable.filter((t) => !dockedTrackSet.has(trackKey(t)));
  }

  const afterDryDockSafetyNet = usable.length;
  console.log("🚢 Dry Dock safety net →", afterDryDockSafetyNet, "tracks");

  // Popularity + age floor
  const POP_MIN = 60;
  const POP_DISCOVERY_MIN = 70;
  const minPop = computeAgeDiscoveryFloor(age, discovery);

  if (usable.length > 0) {
    if (minPop > 0) {
      const beforeDynamic = usable.length;
      usable = usable.filter((t) => getPopularityLocal(t) >= minPop);
      console.log(
        "⭐ Dynamic age/discovery popularity floor →",
        beforeDynamic,
        "→",
        usable.length
      );
    }

    const beforePop = usable.length;
    usable = usable.filter((t) => getPopularityLocal(t) >= POP_MIN);
    console.log(
      "⭐ Global POP_MIN applied →",
      beforePop,
      "→",
      usable.length
    );
  }

  const afterPopularity = usable.length;

  // Genre popularity buckets (for discovery safety)
  const genreBuckets: Record<string, number[]> = {};
  for (const t of usable) {
    const gKey = normStr(t.genre) || "unknown";
    const p = getPopularityLocal(t);
    if (!genreBuckets[gKey]) genreBuckets[gKey] = [];
    genreBuckets[gKey].push(p);
  }
  Object.keys(genreBuckets).forEach((g) =>
    genreBuckets[g].sort((a, b) => a - b)
  );

  const isTopGenrePercentile = (t: HarborTrack, threshold: number): boolean => {
    const gKey = normStr(t.genre) || "unknown";
    const arr = genreBuckets[gKey];
    if (!arr || arr.length === 0) return true;
    const p = getPopularityLocal(t);
    let idx = arr.findIndex((v) => v >= p);
    if (idx === -1) idx = arr.length - 1;
    const percentile = (idx + 1) / arr.length;
    return percentile >= threshold;
  };

  // ---------------------------------------------------
  // Emotional Arc Targets (valence + energy)
  // ---------------------------------------------------

  const currentIntensity =
    typeof journey.currentIntensity === "number"
      ? journey.currentIntensity
      : 0.5;
  const desiredIntensity =
    typeof journey.desiredIntensity === "number"
      ? journey.desiredIntensity
      : 0.5;

  const baseStartValence = valenceForMood(currentMood);
  const baseEndValence = valenceForMood(desiredMood);

  const startValenceForCurve = applyIntensityToValence(
    baseStartValence,
    currentIntensity
  );
  const endValenceForCurve = applyIntensityToValence(
    baseEndValence,
    desiredIntensity
  );

  const startEnergyForCurve = energyForMood(currentMood, currentIntensity);
  const endEnergyForCurve = energyForMood(desiredMood, desiredIntensity);

  console.log("🎚 Emotion targets:", {
    currentMood,
    desiredMood,
    currentIntensity,
    desiredIntensity,
    startValenceForCurve,
    endValenceForCurve,
    startEnergyForCurve,
    endEnergyForCurve,
  });

  // ---------------------------------------------------
  // Scoring: valence, energy, genre, popularity, age bias
  // ---------------------------------------------------

  const discoveryRatio = clamp01(discovery / 100);

  const scored = usable.map((t) => {
    const v =
      typeof t.valence === "number" && !Number.isNaN(t.valence)
        ? t.valence
        : 0.5;
    const e =
      typeof t.energy === "number" && !Number.isNaN(t.energy)
        ? t.energy
        : 0.5;

    const valenceScore = 1 - Math.abs(v - endValenceForCurve); // 0–1
    const energyScore = 1 - Math.abs(e - endEnergyForCurve);   // 0–1

    const genreFit =
      selectedGenres.length === 0
        ? 1
        : selectedGenres.some((g) =>
            normStr(t.genre).includes(normStr(g))
          )
        ? 1
        : 0.5; // partial credit if off-genre

    const popularity = getPopularityLocal(t) / 100;

    let ageBias = 1;
    if (age != null && age >= 45) {
      // older listener: reward popularity more
      ageBias = 0.7 + popularity * 0.3;
    } else if (age != null && age < 30) {
      // younger: allow more variety
      ageBias = 0.9 + (1 - popularity) * 0.2;
    }

    const baseScore =
      valenceScore * 0.4 +
      energyScore * 0.3 +
      genreFit * 0.1 +
      popularity * 0.1 +
      ageBias * 0.1; // weighted mix, 0–1

    return {
      ...t,
      __baseScore: baseScore,
      __valenceScore: valenceScore,
      __energyScore: energyScore,
      __genreFit: genreFit,
      __popularityNorm: popularity,
      __ageBiasNorm: ageBias,
    } as HarborTrack & {
      __baseScore: number;
      __valenceScore: number;
      __energyScore: number;
      __genreFit: number;
      __popularityNorm: number;
      __ageBiasNorm: number;
    };
  });

  // ---------------------------------------------------
  // Discovery Injection: override favorites with new artists
  // ---------------------------------------------------

  const moodCurve: { valence: number; energy: number }[] = [];
  const steps = Math.max(5, Math.min(15, Math.floor(duration / 5)));

  for (let i = 0; i < steps; i++) {
    const t = steps === 1 ? 0 : i / (steps - 1);
    const val = startValenceForCurve + (endValenceForCurve - startValenceForCurve) * t;
    const eng = startEnergyForCurve + (endEnergyForCurve - startEnergyForCurve) * t;

    const baseFuzz = 0.1;
    const fuzzSpan = baseFuzz * discoveryRatio;
    const fuzzV = (Math.random() - 0.5) * fuzzSpan;
    const fuzzE = (Math.random() - 0.5) * fuzzSpan;

    moodCurve.push({
      valence: clamp01(val + fuzzV),
      energy: clamp01(eng + fuzzE),
    });
  }

  const favoriteArtistsSet = new Set(
    (selectedArtists || []).map((a) => normStr(a))
  );

  let discoveryPool: HarborTrack[] = [];
  if (discoveryRatio > 0.05) {
    console.log(`🪄 Discovery active (${Math.round(discoveryRatio * 100)}%)`);

    for (const target of moodCurve) {
      const near = scored
        .map((t) => {
          const v = typeof t.valence === "number" ? t.valence : 0.5;
          const e = typeof t.energy === "number" ? t.energy : 0.5;
          const dv = Math.abs(v - target.valence);
          const de = Math.abs(e - target.energy);
          const moodFit = 1 - (dv * 0.6 + de * 0.4);
          const popOK =
            getPopularityLocal(t) >= POP_DISCOVERY_MIN &&
            isTopGenrePercentile(t, 0.75);
          const isNonFavorite = !favoriteArtistsSet.has(normStr(t.artist));
          const discoveryBoost = isNonFavorite ? 0.2 : 0;

          return {
            track: t,
            curveScore: moodFit + discoveryBoost,
            popOK,
            isNonFavorite,
          };
        })
        .filter((x) => x.popOK)
        .sort((a, b) => b.curveScore - a.curveScore)
        .slice(0, Math.ceil(5 * discoveryRatio))
        .map((x) => x.track);
      discoveryPool.push(...near);
    }

    // Dedup discovery pool
    const seen = new Set<string>();
    discoveryPool = discoveryPool.filter((t) => {
      const key = trackKey(t);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    console.log("🌀 Discovery pool injected:", discoveryPool.length, "tracks");
  } else {
    console.log("🚫 Discovery disabled (ratio too low)");
  }

  // Base list sorted by composite base score
  const sortedByScore = [...scored].sort(
    (a, b) => b.__baseScore - a.__baseScore
  );

  // Merge discovery + base with override behavior
  const targetCount = Math.min(9 + Math.floor((duration / 30) * 3), 30);
  const targetDiscoveryShare =
    discoveryRatio >= 0.7 ? 0.6 : discoveryRatio >= 0.4 ? 0.4 : 0.15;
  const discoveryTargetCount = Math.round(targetCount * targetDiscoveryShare);

  const discoveryFirst: HarborTrack[] = [];
  const baseFirst: HarborTrack[] = [];

  // Fill discoveryFirst with non-favorite artists first
  for (const t of discoveryPool) {
    if (discoveryFirst.length >= discoveryTargetCount) break;
    if (!favoriteArtistsSet.has(normStr(t.artist))) {
      discoveryFirst.push(t);
    }
  }

  // If still short, allow favorite artists to fill the discovery quota
  if (discoveryFirst.length < discoveryTargetCount) {
    for (const t of discoveryPool) {
      if (discoveryFirst.length >= discoveryTargetCount) break;
      if (!discoveryFirst.includes(t)) discoveryFirst.push(t);
    }
  }

  // Fill baseFirst from sortedByScore, excluding any already in discoveryFirst
  const discoveryKeys = new Set(discoveryFirst.map((t) => trackKey(t)));
  for (const t of sortedByScore) {
    if (baseFirst.length + discoveryFirst.length >= targetCount) break;
    if (!discoveryKeys.has(trackKey(t))) baseFirst.push(t);
  }

  let combined: HarborTrack[] = [...discoveryFirst, ...baseFirst];

  // If still short, top up from sortedByScore
  if (combined.length < targetCount) {
    const currentKeys = new Set(combined.map((t) => trackKey(t)));
    for (const t of sortedByScore) {
      if (combined.length >= targetCount) break;
      if (!currentKeys.has(trackKey(t))) {
        combined.push(t);
        currentKeys.add(trackKey(t));
      }
    }
  }

  // ---------------------------------------------------
  // Global Rule-of-Three & Artist Spacing
  // ---------------------------------------------------

  const maxPerArtist = 3;
  const artistCounts: Record<string, number> = {};
  const finalPlaylist: HarborTrack[] = [];

  for (const t of combined) {
    const key = normStr(t.artist) || "unknown";
    const count = artistCounts[key] || 0;
    if (count >= maxPerArtist) continue;

    // No back-to-back same artist unless nothing else available
    const last = finalPlaylist[finalPlaylist.length - 1];
    if (last && normStr(last.artist) === key) {
      // See if there's a different-artist candidate to swap in
      const alt = combined.find(
        (c) =>
          !finalPlaylist.includes(c) &&
          normStr(c.artist) !== key &&
          (artistCounts[normStr(c.artist) || "unknown"] || 0) < maxPerArtist
      );
      if (alt) {
        const altKey = normStr(alt.artist) || "unknown";
        artistCounts[altKey] = (artistCounts[altKey] || 0) + 1;
        finalPlaylist.push(alt);
        continue;
      }
    }

    artistCounts[key] = count + 1;
    finalPlaylist.push(t);
  }

  // If we still have fewer than targetCount and spacing logic skipped some,
  // we accept that; quality > quantity.

  // ---------------------------------------------------
  // Build moodArc from final playlist
  // ---------------------------------------------------

  const moodArc = finalPlaylist.map((t, i) => {
    const v =
      typeof t.valence === "number" && !Number.isNaN(t.valence)
        ? t.valence
        : 0.5;
    const e =
      typeof t.energy === "number" && !Number.isNaN(t.energy)
        ? t.energy
        : 0.5;
    return { valence: v, energy: e };
  });

  // ---------------------------------------------------
  // Build reasoning objects per track
  // ---------------------------------------------------

  const reasoning: TrackDecision[] = finalPlaylist.map((t, index) => {
    const key = trackKey(t);
    const scoredItem = scored.find((s) => trackKey(s) === key);

    const v =
      typeof t.valence === "number" && !Number.isNaN(t.valence)
        ? t.valence
        : 0.5;
    const e =
      typeof t.energy === "number" && !Number.isNaN(t.energy)
        ? t.energy
        : 0.5;

    const valenceFit = scoredItem
      ? scoredItem.__valenceScore * 100
      : (1 - Math.abs(v - endValenceForCurve)) * 100;
    const energyFit = scoredItem
      ? scoredItem.__energyScore * 100
      : (1 - Math.abs(e - endEnergyForCurve)) * 100;
    const genreFit = scoredItem ? scoredItem.__genreFit * 100 : 50;
    const popularity = scoredItem
      ? scoredItem.__popularityNorm * 100
      : getPopularityLocal(t);
    const ageBias = scoredItem ? scoredItem.__ageBiasNorm * 100 : 100;
    const discoveryBoost = favoriteArtistsSet.has(normStr(t.artist))
      ? 20
      : 40; // rough signal: non-favorite gets more "discovery credit"

    const components: TrackScoreComponents = {
      valenceFit,
      energyFit,
      genreFit,
      popularity,
      ageBias,
      artistDiversity: 100, // early cap already enforced
      discoveryBoost,
    };

    const reasons: string[] = [];

    reasons.push(
      `Valence fit: track valence=${v.toFixed(
        2
      )} vs target end=${endValenceForCurve.toFixed(2)} (score≈${valenceFit.toFixed(
        1
      )}).`
    );
    reasons.push(
      `Energy fit: track energy=${e.toFixed(
        2
      )} vs target end=${endEnergyForCurve.toFixed(2)} (score≈${energyFit.toFixed(
        1
      )}).`
    );
    if (selectedGenres.length > 0) {
      if (
        selectedGenres.some((g) =>
          normStr(t.genre).includes(normStr(g))
        )
      ) {
        reasons.push(`Genre match: ${t.genre} is within selected genres.`);
      } else {
        reasons.push(
          `Genre partial: ${t.genre} is outside selected genres, allowed for arc shape/discovery.`
        );
      }
    }
    if (favoriteArtistsSet.has(normStr(t.artist))) {
      reasons.push(
        `Artist: ${t.artist} is a favorite; kept within rule-of-three to avoid over-dominance.`
      );
    } else if (favoriteArtistsSet.size > 0) {
      reasons.push(
        `Artist: ${t.artist} is a discovery artist (not in favorites), admitted by discovery logic.`
      );
    }

    reasons.push(
      `Popularity≈${Math.round(
        popularity
      )} (age-aware floor + discovery-safe genre percentile).`
    );

    if (index > 0) {
      const prev = finalPlaylist[index - 1];
      if (normStr(prev.artist) === normStr(t.artist)) {
        reasons.push(
          `Note: Same artist as previous due to limited alternative candidates respecting all constraints.`
        );
      } else {
        reasons.push(
          `Artist spacing: different from previous track to keep variety.`
        );
      }
    }

    const score =
      valenceFit * 0.4 +
      energyFit * 0.3 +
      genreFit * 0.1 +
      popularity * 0.1 +
      ageBias * 0.1;

    return {
      index,
      track: { ...t },
      score,
      components,
      reasons,
    };
  });

  // ---------------------------------------------------
  // Diagnostics & AI Summary
  // ---------------------------------------------------

  const diagnostic: HarborDiagnostic = {
    totalLibrary,
    afterSeasonal,
    afterDryDock,
    afterUnion,
    afterEarlyReject,
    afterDiversityCap,
    afterRejectsLegacy,
    afterDryDockSafetyNet,
    afterPopularity,
    discoveryRatio,
    targetCount,
    artistCounts,
  };

  const aiSummary =
    deriveAIGoal(journey) +
    "\n\n" +
    buildSelfAssessment(journey, finalPlaylist, moodArc, diagnostic);

  console.log(
    "✅ Harbor Engine built playlist:",
    finalPlaylist.length,
    "tracks (target ~",
    targetCount,
    ")"
  );
  console.groupEnd();

  return {
    playlist: finalPlaylist,
    reasoning,
    moodArc,
    aiSummary,
    diagnostic,
  };
}
