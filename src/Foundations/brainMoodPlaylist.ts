// ============================================================================
// 🧠 DeepWavz — Mood Journey Brain (Framer Sandbox, 80% Filter Only)
// ============================================================================

export type EmotionKey =
  | "EchoesOfBlue"
  | "LowTide"
  | "StillWaters"
  | "HeartInStereo"
  | "InspirationIsland"
  | "InTheZone"
  | "FullSail"
  | "StormSurge"
  | "ChoppyWaters";

export type IntensityBand = "F1" | "F2";

// ---------------------------------------------------------------------------
// TRACK TYPE
// ---------------------------------------------------------------------------

export type DWTrack = {
  trackId?: string;
  id?: string;
  title?: string;
  artist?: string;

  emotionKey?: EmotionKey | null;
  emotionIntensity?: IntensityBand | null;

  secondaryEmotionKey?: EmotionKey | null;
  secondaryEmotionIntensity?: IntensityBand | null;

  primaryGenre?: string | null;
  dw_primaryGenre?: string | null;
  dw_secondaryGenres?: string[] | null;
  artistKey?: string | null;

  isSeasonal?: boolean;
  isChildrenContent?: boolean;
  childrenContent?: boolean;
  isDryDocked?: boolean;

  popularity?: number;
  discoverabilityTier?: "core" | "adjacent" | "novel";
  lastPlayedAt?: number | null;
  isFromUserLibrary?: boolean;

  culturalEnvironment?: string | null;
  culturalEnvironmentSecondary?: string | null;

  activityTags?: string[];
  environmentTags?: string[];
};

// ---------------------------------------------------------------------------
// JOURNEY TYPE
// ---------------------------------------------------------------------------
export type DWJourney = {
  currentMood?: EmotionKey;
  desiredMood?: EmotionKey;

  durationMinutes?: number;
  duration?: number;

  discovery?: number;
  activity?: string;
  environment?: string;

  toggles?: {
    seasonalOn?: boolean;
    childrenOn?: boolean;
  };

  // 🔒 Playlist Overrides
  contentOverrides?: {
    seasonalOnly?: boolean;
    childrenOnly?: boolean;
    cleanOnly?: boolean;
    instrumentalMode?: "allowed" | "only" | "exclude";
  };

  [key: string]: any;
};

// ---------------------------------------------------------------------------
// FRAMER FRAME TYPE (corrected to use backboneSlots)
// ---------------------------------------------------------------------------

export type DWFrameSlot = {
  index: number;
  emotion: EmotionKey;
  intensity: IntensityBand;
  phase?: "early" | "mid" | "late";
};

export type DWJourneyFrame = {
  backboneSlots: {
    emotionKey: EmotionKey;
    intensity: IntensityBand;
    phase?: "early" | "mid" | "late";
  }[];

  slope?: "up" | "down" | "flat";
  steps?: number;
  discoveryCap?: number;
  context?: {
    activity?: string;
    environment?: string;
  };
  [key: string]: any;
};

export type DWBrainSlotBucket = {
  slotIndex: number;
  emotion: EmotionKey;
  intensity: IntensityBand;
  phase?: "early" | "mid" | "late";
  candidates: DWTrack[];
};

// ---------------------------------------------------------------------------
// FLAGS (ALL OFF — 20% logic is builder-only)
// ---------------------------------------------------------------------------

const ENABLE_ACTIVITY_PURPOSE_FILTER = false;
const ENABLE_ENVIRONMENT_FILTER = false;
const ENABLE_LAST_PLAYED_FILTER = false;
const ENABLE_POPULARITY_FLOOR = false;

// ---------------------------------------------------------------------------
// EMOTION ORDER
// ---------------------------------------------------------------------------

const EMOTION_ORDER: EmotionKey[] = [
  "EchoesOfBlue",
  "LowTide",
  "StillWaters",
  "HeartInStereo",
  "InspirationIsland",
  "InTheZone",
  "FullSail",
  "StormSurge",
  "ChoppyWaters",
];

function emotionDistance(a: EmotionKey, b: EmotionKey): number {
  const ia = EMOTION_ORDER.indexOf(a);
  const ib = EMOTION_ORDER.indexOf(b);
  if (ia === -1 || ib === -1) return Number.MAX_SAFE_INTEGER;
  return Math.abs(ia - ib);
}

// ---------------------------------------------------------------------------
// UTILS
// ---------------------------------------------------------------------------

function normalizeDiscovery(journey: DWJourney): number {
  const raw = journey.discovery;
  if (raw == null) return 0;
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return n <= 1 ? n * 100 : Math.min(100, Math.max(0, n));
}

function getToggles(journey: DWJourney) {
  const t = journey.toggles || {};
  return {
    seasonalOn: t.seasonalOn !== false,
    childrenOn: t.childrenOn === true,
  };
}

function isSeasonalTrack(t: DWTrack): boolean {
  return t.isSeasonal === true;
}

function isChildrenTrack(t: DWTrack): boolean {
  return t.isChildrenContent === true;
}

// 🔴 FIX — unified dry dock check (track + artist, normalized)
function isDryDockedTrack(
  t: DWTrack,
  ctx?: {
    dryDocked?: Set<string>;
    artistDryDocked?: Set<string>;
    trackKey?: (t: DWTrack) => string;
  }
): boolean {
  if (!ctx) return false;

  const normalize = (s: string) =>
    s?.toLowerCase().replace(/\s+/g, " ").trim();

  const key =
    ctx.trackKey && typeof ctx.trackKey === "function"
      ? ctx.trackKey(t)
      : (t as any).id || "";

  const artist = normalize((t as any).artist || "");

  const isArtistBlocked = ctx.artistDryDocked?.has(artist);

  return (
    (ctx.dryDocked && ctx.dryDocked.has(key)) ||
    isArtistBlocked
  );
}

function isChildrenJourney(journey: DWJourney): boolean {
  const env = (journey.environment || "").toLowerCase();
  const act = (journey.activity || "").toLowerCase();
  return (
    /kids|children|family|nursery|playroom|classroom/.test(env) ||
    /kids|children|family|storytime|bedtime/.test(act)
  );
}

function passesActivityPurposeFilter(_t: DWTrack): boolean {
  return true;
}

function passesEnvironmentFilter(_t: DWTrack): boolean {
  return true;
}

function passesLastPlayedFilter(t: DWTrack): boolean {
  // 🔴 SAFE VERSION — time-based cooldown only
  // prevents immediate repeats without requiring playlist index system

  const COOLDOWN_MS = 1000 * 60 * 60 * 2; // 2 hours

  if (!t.lastPlayedAt) return true;

  const now = Date.now();
  const elapsed = now - t.lastPlayedAt;

  if (elapsed < COOLDOWN_MS) {
    return false;
  }

  return true;
}
function passesPopularityFloor(_t: DWTrack): boolean {
  return true;
}

function getTrackEmotionKeys(t: DWTrack) {
  return {
    primary: t.emotionKey || undefined,
    primaryIntensity: t.emotionIntensity || undefined,
    secondary: t.secondaryEmotionKey || undefined,
    secondaryIntensity: t.secondaryEmotionIntensity || undefined,
  };
}

function matchesSlotExact(t: DWTrack, slot: DWFrameSlot): boolean {
  const ek = getTrackEmotionKeys(t);
  return (
    (ek.primary === slot.emotion && ek.primaryIntensity === slot.intensity) ||
    (ek.secondary === slot.emotion && ek.secondaryIntensity === slot.intensity)
  );
}

function matchesSlotLoose(t: DWTrack, slot: DWFrameSlot): boolean {
  const ek = getTrackEmotionKeys(t);
  if (!ek.primary && !ek.secondary) return false;

  if (ek.primary === slot.emotion || ek.secondary === slot.emotion) return true;

  const trackEmotion = ek.primary || ek.secondary;
  if (!trackEmotion) return false;

  return emotionDistance(slot.emotion, trackEmotion) === 1;
}

// ============================================================================
// MAIN — ADDITIVE DIAGNOSTIC LOGGING
// ============================================================================

export function buildMoodJourneyBuckets(
  tracks: DWTrack[] | null | undefined,
  frame: DWJourneyFrame | null | undefined,
  journey: DWJourney
): DWBrainSlotBucket[] {
  const input = Array.isArray(tracks) ? tracks : [];

  console.log("🧩 [Brain] Incoming tracks (first 5):", input.slice(0, 5));

  if (!frame || !Array.isArray(frame.backboneSlots) || frame.backboneSlots.length === 0) {
    console.log("🛑 [Brain] FRAME INVALID — missing backboneSlots");
    return [];
  }

  const discovery = normalizeDiscovery(journey);

  console.log("🧠 [Brain INIT]", {
    totalTracks: input.length,
    discovery,
    slope: frame.slope,
    rawSlots: frame.backboneSlots,
  });

// -------------------------------------------------------------------------
// STEP 1 — GLOBAL 80% GATES (with full diagnostics)
// -------------------------------------------------------------------------

const globallyEligible: DWTrack[] = [];

// 🔴 FIX — build Dry Dock context (aligned with Library)
const dryDocked = new Set<string>((journey as any).dryDockTracks || []);
const artistDryDocked = new Set<string>(
  ((journey as any).dryDockArtists || []).map((a: string) =>
    a.toLowerCase().trim()
  )
);

// 🔴 FIX — EXACT trackKey alignment with Library
const getTrackKey = (t: DWTrack) =>
  (t as any).id ||
  (t as any).filePath ||
  `${(t as any).title || "?"}__${(t as any).artist || "?"}__${(t as any).album || "?"}`;

for (const t of input) {
  const failReasons: string[] = [];

console.log("🧪 Builder Check", {
  artist: t.artist,
  normalized: (t.artist || "").toLowerCase().trim(),
  dryDockArtists: [...artistDryDocked],
});

  // 🔴 FIX — pass context with correct key
  if (
    isDryDockedTrack(t, {
      dryDocked,
      artistDryDocked,
      trackKey: getTrackKey,
    })
  )
    failReasons.push("dryDocked");

  const toggles = getToggles(journey);
  const overrides = journey.contentOverrides || {};

  if (!toggles.seasonalOn && isSeasonalTrack(t)) failReasons.push("seasonalBlocked");
  if (
  !overrides.childrenOnly &&
  !toggles.childrenOn &&
  isChildrenTrack(t) &&
  !isChildrenJourney(journey)
)
  failReasons.push("childrenBlocked");
  // 🔒 HARD OVERRIDES — enforced before slot ponds
  if (overrides.seasonalOnly) {
    const g = String(t.primaryGenre || t.dw_primaryGenre || "").toLowerCase();
    const text = `${t.title || ""} ${(t as any).album || ""} ${g}`.toLowerCase();

    const isSeasonal =
      t.isSeasonal === true ||
      g.includes("seasonal") ||
      g.includes("holiday") ||
      g.includes("christmas") ||
      text.includes("christmas") ||
      text.includes("holiday") ||
      text.includes("halloween") ||
      text.includes("easter") ||
      text.includes("valentine") ||
      text.includes("xmas") ||
      text.includes("winter") ||
      text.includes("snow") ||
      text.includes("noel") ||
      text.includes("yuletide");

    if (!isSeasonal) failReasons.push("seasonalOnlyBlocked");
  }

  if (overrides.childrenOnly) {
    if (t.childrenContent !== true && (t as any).isChildrenContent !== true) {
      failReasons.push("childrenOnlyBlocked");
    }
  }

  if (overrides.cleanOnly) {
    if ((t as any).kidsSafe !== true) {
      failReasons.push("cleanOnlyBlocked");
    }
  }

  if (overrides.instrumentalMode === "only") {
    const texture = String((t as any).textureClass || "").toLowerCase();
    const vocalMode = String((t as any).vocalMode || "").toLowerCase();

    const isInstrumental =
      vocalMode === "instrumental" ||
      vocalMode === "mostly_instrumental" ||
      texture === "ambient" ||
      texture === "instrumental";

    if (!isInstrumental) failReasons.push("instrumentalOnlyBlocked");
  }

  if (overrides.instrumentalMode === "exclude") {
    const texture = String((t as any).textureClass || "").toLowerCase();
    const vocalMode = String((t as any).vocalMode || "").toLowerCase();

    const isInstrumental =
      vocalMode === "instrumental" ||
      vocalMode === "mostly_instrumental" ||
      texture === "ambient" ||
      texture === "instrumental";

    if (isInstrumental) failReasons.push("instrumentalExcluded");
  }

  // ------------------------------------------------
  // GENRE GATE (NEW)
  // ------------------------------------------------
  if (journey.selectedGenres?.length) {
    if (
      t.primaryGenre === "Other" &&
      !journey.selectedGenres.includes("Other")
    ) {
      failReasons.push("otherGenreBlocked");
    } else if (
      t.primaryGenre !== "Other" &&
      !journey.selectedGenres.includes(t.primaryGenre)
    ) {
      failReasons.push("genreBlocked");
    }
  }

  if (!passesActivityPurposeFilter(t)) failReasons.push("activityFilter");
  if (!passesEnvironmentFilter(t)) failReasons.push("environmentFilter");
  if (!passesLastPlayedFilter(t)) failReasons.push("recentlyPlayed");
  if (!passesPopularityFloor(t)) failReasons.push("popularityFloor");

  if (failReasons.length === 0) {
    globallyEligible.push(t);
  } else {
    console.log("🚫 [GateFail]", {
      id: t.id || t.trackId,
      title: t.title,
      emotionKey: t.emotionKey,
      emotionIntensity: t.emotionIntensity,
      failReasons,
    });
  }
}

console.log("🧱 [Brain] Global 80%:", {
  before: input.length,
  after: globallyEligible.length,
});

if (globallyEligible.length === 0) {
  console.log("🔥 [Brain] NO TRACKS SURVIVED 80% GATES");
}

// -------------------------------------------------------------------------
// STEP 2 — NORMALIZE SLOTS
// -------------------------------------------------------------------------
const normalizedSlots = frame.backboneSlots.map((s, i) => ({
  index: i,
  emotion: s.emotionKey,
  intensity: s.intensity,
  phase: s.phase,
}));

console.log("🎯 [Brain] Normalized slots:", normalizedSlots);

// ----------------------------------------------------------
// CHILD CONTENT GATE
// Prevent children's songs unless a children environment
// is explicitly selected
// ----------------------------------------------------------

if (!journey.environment?.toLowerCase().includes("child")) {
  globallyEligible.splice(
    0,
    globallyEligible.length,
    ...globallyEligible.filter(t => !t.childrenContent)
  );
}

// ----------------------------------------------------------
// ENVIRONMENT COMPATIBILITY GATE
// Prefer tracks matching the journey environment
// but only enforce if enough tracks remain
// ----------------------------------------------------------

const env = journey.environment?.toLowerCase() ?? "";

if (env) {

  const envMatches = globallyEligible.filter(t =>
    t.culturalEnvironment?.toLowerCase() === env ||
    t.culturalEnvironmentSecondary?.toLowerCase() === env
  );

  // Only enforce if we still have a healthy pool
  if (envMatches.length > 30) {
    globallyEligible.splice(
      0,
      globallyEligible.length,
      ...envMatches
    );

    console.log("🌍 [Brain] Environment gate applied:", env, "tracks:", envMatches.length);
  } else {
    console.log("🌍 [Brain] Environment gate skipped (pool too small):", env, "matches:", envMatches.length);
  }
}

const buckets: DWBrainSlotBucket[] = [];

// -------------------------------------------------------------------------
// STEP 3 — BUILD PONDS
// -------------------------------------------------------------------------
const MIN_POOL = 12;

for (const slot of normalizedSlots) {
  console.log("🎯 [Slot] START", slot);

  // -----------------------------------------------------
  // 1️⃣ EXACT MATCH — emotion + requested intensity
  // -----------------------------------------------------
  let pond = globallyEligible.filter(t => matchesSlotExact(t, slot));
  console.log(`   🎯 EXACT pond for slot ${slot.index}:`, pond.length);

  // -----------------------------------------------------
  // 2️⃣ SAME EMOTION INTENSITY FALLBACK
  // -----------------------------------------------------
  if (pond.length < MIN_POOL) {
    const sameEmotion = globallyEligible.filter(
      t =>
        t.emotionKey === slot.emotion &&
        t.emotionIntensity !== slot.intensity
    );

    if (sameEmotion.length) {
      console.log(
        `   🔁 SAME EMOTION intensity fallback added for slot ${slot.index}:`,
        sameEmotion.length
      );
      pond = [...pond, ...sameEmotion];
    }
  }

  // -----------------------------------------------------
  // 3️⃣ ADJACENT ARC EMOTION BORROW
  // -----------------------------------------------------
  if (pond.length < MIN_POOL) {
    const ARC_PREVIOUS: Record<string, string> = {
      LowTide: "EchoesOfBlue",
      StillWaters: "LowTide",
      InspirationIsland: "StillWaters",
      InTheZone: "InspirationIsland",
      FullSail: "InTheZone"
    };

    const prevEmotion = ARC_PREVIOUS[slot.emotion];

    if (prevEmotion) {
      const adjacent = globallyEligible.filter(
        t => t.emotionKey === prevEmotion
      );

      if (adjacent.length) {
        console.log(
          `   🌊 ARC borrow from ${prevEmotion} for slot ${slot.index}:`,
          adjacent.length
        );
        pond = [...pond, ...adjacent];
      }
    }
  }

  // -----------------------------------------------------
  // 4️⃣ LOOSE MATCH — LAST RESORT
  // -----------------------------------------------------
  if (pond.length === 0) {
    pond = globallyEligible.filter(t => matchesSlotLoose(t, slot));
    console.log(`   🎯 LOOSE pond for slot ${slot.index}:`, pond.length);
  }

  // 🔴 NEW — HARD DRY DOCK ENFORCEMENT (FINAL SAFETY NET)
  pond = pond.filter(t =>
    !isDryDockedTrack(t, {
      dryDocked,
      artistDryDocked,
      trackKey: getTrackKey,
    })
  );

  if (pond.length === 0) {
    console.log(
      `   ❌ EMPTY SLOT → emotion=${slot.emotion}, intensity=${slot.intensity}`
    );
  }

  // Shuffle pond to prevent deterministic playlist selection
  const shuffledPond = [...pond].sort(() => Math.random() - 0.5);

  buckets.push({
    slotIndex: slot.index,
    emotion: slot.emotion,
    intensity: slot.intensity,
    phase: slot.phase,
    candidates: shuffledPond,
  });
}

console.log("📦 [Brain] Buckets Summary:", {
  totalSlots: buckets.length,
  emptySlots: buckets.filter(b => b.candidates.length === 0).length,
});

return buckets;
}

// ============================================================================
// QUICK TEST BUILDER
// ============================================================================
export function buildMoodJourneyPlaylist_framerSandbox(
  tracks: DWTrack[] | null | undefined,
  frame: DWJourneyFrame | null | undefined,
  journey: DWJourney
): DWTrack[] {
  const buckets = buildMoodJourneyBuckets(tracks, frame, journey);
  const usedIds = new Set<string>();
  const out: DWTrack[] = [];

  for (const bucket of buckets) {
    const pick = bucket.candidates.find(t => {
      const id =
        t.trackId ||
        t.id ||
        (t.artist && t.title ? `${t.artist}::${t.title}` : undefined);

      if (!id) return true;
      if (usedIds.has(id)) return false;

      usedIds.add(id);
      return true;
    });

    if (pick) out.push(pick);
  }

  console.log("🎵 [Brain] TEST PLAYLIST:", {
    requestedSlots: buckets.length,
    picked: out.length,
  });

  return out;
}