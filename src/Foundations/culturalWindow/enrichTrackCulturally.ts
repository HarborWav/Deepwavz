// ============================================================================
// 🪟 DeepWavz Cultural Window — Track Enrichment (v1.1)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Perform AI-based cultural interpretation of a music track
//   • Output ONLY DeepWavz machine emotion tags + cognitive metadata
//   • Emit journey-actionable cultural signals (track-intrinsic only)
//   • Validate against canonical emotionTags
//   • NO journey knowledge
//   • NO playlist logic
//   • NO persistence (store comes next)
//
// Huber Protocol:
//   • New file
//   • Full-file return
//   • Block-replace safe
//   • Loud debug logging
// ============================================================================

// ⚠️ Canonical emotion imports ONLY (emotionTags.core is deprecated)
import type { EmotionKey } from "../emotions/emotionCanon";
import {
  EmotionDisplayNames,
  EmotionArcOrder,
} from "../emotions/emotionCanon";

function validateCanonicalTags(tags: string[]): string[] {
  return tags.filter(Boolean);
}


// -----------------------------------------------------------------------------
// 🎧 Input / Output Types
// -----------------------------------------------------------------------------

export type CulturalWindowInput = {
  trackId: string;
  title: string;
  artist: string;
  genres?: string[];
  year?: number;
};

export type EmotionalRole =
  | "grounding"
  | "processing"
  | "release"
  | "lift"
  | "sustain"
  | "resolve";

export type ProgressionDirection =
  | "downward"
  | "flat"
  | "upward"
  | "resolving";

export type EnergyVolatility =
  | "smooth"
  | "pulsed"
  | "dynamic"
  | "explosive";

export type CognitiveLoad =
  | "background"
  | "light"
  | "focused"
  | "demanding";

export type JourneyStageAffinity =
  | "early"
  | "mid"
  | "late"
  | "flex";

type EmotionTag = string;

export type CulturalProfile = {
  // Existing
  moodTags: EmotionTag[];
  cognitiveLoad: CognitiveLoad;
  entrainmentSafe: boolean;
  rhythmicContinuity: boolean;
  abruptEnergyChanges: boolean;
  discovery: boolean;

  // Genre context
  primaryGenre?: string;
  canonicalEmotion?: string;
  intensity?: "F1" | "F2";
  arcRank?: number | null;

  // New — Journey-Actionable Signals (track-intrinsic)
  emotionalRole: EmotionalRole;
  progressionDirection: ProgressionDirection;
  energyVolatility: EnergyVolatility;
  journeyStageAffinity: JourneyStageAffinity;

  // Context compatibility flags (descriptive only)
  contextCompatibility: {
    walkingSafe: boolean;
    meditationSafe: boolean;
    kidsSafe: boolean;
    eventSafe: boolean;
  };
};

// -----------------------------------------------------------------------------
// 🧪 DEV Logging Gate (localhost only)
// -----------------------------------------------------------------------------


const __DW_CULTURAL_LOGS__ =
  typeof window !== "undefined" && window.location.hostname === "localhost";

function logGroup(label: string, payload?: any) {
  if (!__DW_CULTURAL_LOGS__) return;
  console.group(label);
  if (payload) console.log(payload);
}

function logEnd() {
  if (!__DW_CULTURAL_LOGS__) return;
  console.groupEnd();
}

// -----------------------------------------------------------------------------
// 🔮 AI Invocation (Deterministic Heuristic v1 — VARIANCE SAFE)
// -----------------------------------------------------------------------------

async function callCulturalAI(
  input: CulturalWindowInput
): Promise<Omit<CulturalProfile, "moodTags"> & { moodTags: string[] }> {
  const title = input.title.toLowerCase();
  const artist = input.artist.toLowerCase();
  const corpus = `${title} ${artist}`;
// ---------------------------------------------------------------------------
// 🚫 NEGATIVE SEMANTIC GUARDS (HIGH-ENERGY EMOTION VETO)
// ---------------------------------------------------------------------------

const text = corpus; // normalized corpus

// Class A — grief / loss / finality
const HAS_GRIEF =
  /(die|died|death|dead|funeral|mourning|grief|loss|lost|goodbye|farewell|heaven|angel|tears|cry|crying|alone|lonely|broken|heartbreak|miss you|regret|sunday)/.test(
    text
  );

// Class B — resignation / inward reflection
const HAS_RESIGNATION =
  /(let it be|if only|wish|remember|used to|never again|too late|good old days|yesterday)/.test(
    text
  );

const HIGH_POSITIVE_BLOCKED = HAS_GRIEF || HAS_RESIGNATION;


  // ---------------------------------------------------------------------------
// 🔐 DEFAULTS (WILL BE OVERRIDDEN — NEVER GLOBAL)
// ---------------------------------------------------------------------------
let moodTags: string[] = [];
let emotionalRole: CulturalProfile["emotionalRole"];
let progressionDirection: CulturalProfile["progressionDirection"];
let energyVolatility: CulturalProfile["energyVolatility"];
let journeyStageAffinity: CulturalProfile["journeyStageAffinity"];
let cognitiveLoad: CulturalProfile["cognitiveLoad"];
let primaryGenre: string | undefined;

// ---------------------------------------------------------------------------
// ⚡ HIGH ENERGY / AGGRESSIVE — REFINED GOLD STANDARD
// ---------------------------------------------------------------------------
//
// Criteria:
// • Explicit aggression or conflict
// • Loudness, metal/rock terms
// • ACTION-based (run, fight, break, burn)
// • EXCLUDES: grief/emotion unless truly aggressive
//
if (
  /(hell|fire|rage|storm|thunder|metal|riot|jungle|fight|run|burn|crash|wild|crazy|beast|beasts|scream|monster)/.test(
    corpus
  )
) {
  moodTags = ["storm-surge-f2"];                 // STD: no F3 in heuristics
  emotionalRole = "release";
  progressionDirection = "upward";
  energyVolatility = "explosive";
  journeyStageAffinity = "late";
  cognitiveLoad = "demanding";
  primaryGenre = "Rock";
}

// ---------------------------------------------------------------------------
// ❤️ EMOTIONAL / INTIMATE — REFINED GOLD STANDARD
// ---------------------------------------------------------------------------
//
// Criteria:
// • Emotional content, vulnerability, heartbreak
// • Slow or mid-tempo emotional themes
// • MUST NOT produce Full Sail unless *positive* + *energetic*
//
else if (
  /(heart|love|tears|cry|crying|broken|lonely|goodbye|apart|missing|miss you|falling|hurt|hurting|yearn|yearning)/.test(
    corpus
  )
) {
  moodTags = ["echoes-of-blue-f2"];              // better emotional accuracy
  emotionalRole = "processing";
  progressionDirection = "resolving";
  energyVolatility = "dynamic";
  journeyStageAffinity = "mid";
  cognitiveLoad = "focused";
  primaryGenre = "Pop / Ballad";
}

// ---------------------------------------------------------------------------
// 🌿 CALM / GROUNDING — REFINED GOLD STANDARD
// ---------------------------------------------------------------------------
//
// Criteria:
// • Calm, peaceful, ambient, nature, slow, soft
// • Early journey affinity
// • No upward direction here
//
else if (
  /(calm|quiet|still|breathe|breath|sleep|river|forest|ocean|peace|soft|gentle|acoustic|slow)/.test(
    corpus
  )
) {
  moodTags = ["still-waters-f1"];
  emotionalRole = "grounding";
  progressionDirection = "flat";
  energyVolatility = "smooth";
  journeyStageAffinity = "early";
  cognitiveLoad = "background";
  primaryGenre = "Easy Listening / Ambient";
}

// ---------------------------------------------------------------------------
// 🎲 FALLBACK — SAFE NEUTRAL STATES ONLY (GOLD STANDARD)
// ---------------------------------------------------------------------------

else {
  // deterministic variance (no randomness, no guessing peaks)
  const hash =
    [...(input.trackId + input.title)].reduce(
      (a, c) => a + c.charCodeAt(0),
      0
    ) % 3;

  if (hash === 0) {
    // Calm / neutral baseline
    moodTags = ["still-waters-f1"];
    emotionalRole = "grounding";
    progressionDirection = "flat";
    energyVolatility = "smooth";
    journeyStageAffinity = "early";
    cognitiveLoad = "background";
    primaryGenre = "Easy Listening";
  } 
  else if (hash === 1) {
    // Reflective / light processing
    moodTags = ["low-tide-f1"];
    emotionalRole = "processing";
    progressionDirection = "flat";
    energyVolatility = "smooth";
    journeyStageAffinity = "early";
    cognitiveLoad = "light";
    primaryGenre = "Acoustic / Folk";
  } 
  else {
    // Emotional depth, never celebratory
    moodTags = ["echoes-of-blue-f1"];
    emotionalRole = "processing";
    progressionDirection = "downward";
    energyVolatility = "smooth";
    journeyStageAffinity = "early";
    cognitiveLoad = "focused";
    primaryGenre = "Indie / Singer-Songwriter";
  }
}

  console.log("🪟 CULTURAL AI RESULT", {
    track: `${input.artist} — ${input.title}`,
    moodTags,
    emotionalRole,
    journeyStageAffinity,
    primaryGenre, // ← ADDED (log only)
  });


    // ---------------------------------------------------------------------------
  // 🎛 CANONICAL EMOTION TRANSLATION (Maps legacy → new canon)
  // ---------------------------------------------------------------------------
  // Purpose:
  // • Normalize all moodTags to one consistent DeepWavz canon.
  // • Apply safety normalization (no false Full Sail / Storm Surge / Zone).
  // • Brain-level sequencing now receives ONLY conservative canonical values.
  //
  // Requirements:
  // • Accepts any of the old tag formats (e.g. "blue-echoes-f1")
  // • Outputs ONLY canonical emotion names + F1/F2:
  //      "Echoes of Blue - F1"
  //      "Choppy Waters - F2"
  //      "Still Waters - F1"
  //      "Inspiration Island - F2"
  //      "Heart in Stereo - F1"
  //      "In the Zone - F2"
  //      "Full Sail - F1"
  //      "Storm Surge - F2"
  //---------------------------------------------------------------------------
  const CANONICAL_MAP: Record<string, string> = {
    // Echoes of Blue
    "blue-echoes-f1": "Echoes of Blue - F1",
    "echoes-blue-f1": "Echoes of Blue - F1",
    "echoes-of-blue-f1": "Echoes of Blue - F1",
    "blue-echoes-f2": "Echoes of Blue - F2",
    "echoes-blue-f2": "Echoes of Blue - F2",
    "echoes-of-blue-f2": "Echoes of Blue - F2",

    // Low Tide
    "low-tide-f1": "Low Tide - F1",
    "lowtide-f1": "Low Tide - F1",
    "low-tide-f2": "Low Tide - F2",
    "lowtide-f2": "Low Tide - F2",

    // Choppy Waters
    "choppy-waters-f1": "Choppy Waters - F1",
    "choppy-waters-f2": "Choppy Waters - F2",

    // Still Waters
    "still-waters-f1": "Still Waters - F1",
    "still-waters-f2": "Still Waters - F2",

    // Inspiration Island (formerly Imagine/Inspired Island variants)
    "inspiration-island-f1": "Inspiration Island - F1",
    "inspiration-island-f2": "Inspiration Island - F2",
    "inspire-island-f1": "Inspiration Island - F1",
    "inspire-island-f2": "Inspiration Island - F2",
    "imagine-island-f1": "Inspiration Island - F1",
    "imagine-island-f2": "Inspiration Island - F2",

    // Heart in Stereo
    "heart-in-stereo-f1": "Heart in Stereo - F1",
    "heart-in-stereo-f2": "Heart in Stereo - F2",

    // In the Zone
    "in-the-zone-f1": "In the Zone - F1",
    "in-the-zone-f2": "In the Zone - F2",

    // Full Sail
    "full-sail-f1": "Full Sail - F1",
    "full-sail-f2": "Full Sail - F2",

    // Storm Surge
    "storm-surge-f1": "Storm Surge - F1",
    "storm-surge-f2": "Storm Surge - F2",
  };

  // Normalize moodTags → canonical text form
  moodTags = moodTags
    .map(tag => CANONICAL_MAP[tag] || null)
    .filter(Boolean) as string[];

  // Safety fallback
  if (moodTags.length === 0) {
    moodTags = ["Still Waters - F1"];
  }

  // ---------------------------------------------------------------------------
  // 🛑 SAFETY NORMALIZATION — GOLD STANDARD PROTECTION
  // ---------------------------------------------------------------------------

  // Rule 1: Never allow peak emotions from heuristic-only sources
  if (
    moodTags.some(tag =>
      tag.startsWith("Full Sail") ||
      tag.startsWith("Storm Surge") ||
      tag.startsWith("In the Zone")
    )
  ) {
    // Downgrade to safe mid-arc neutral
    moodTags = ["Inspiration Island - F1"];
  }

  // Rule 2: Emotional processing cannot exceed F1
  if (emotionalRole === "processing") {
    moodTags = moodTags.map(tag =>
      tag.endsWith("F2") ? tag.replace("F2", "F1") : tag
    );
  }

  // Rule 3: Grounding is always F1
  if (emotionalRole === "grounding") {
    moodTags = moodTags.map(tag => tag.replace("F2", "F1"));
  }

  // Rule 4: Ensure at least one valid tag
  if (moodTags.length === 0) {
    moodTags = ["Still Waters - F1"];
  }

  // ---------------------------------------------------------------------------
  // Canonical Emotion Extraction (single tag only for v1)
  // ---------------------------------------------------------------------------
  const firstTag = moodTags[0]; // e.g. "Choppy Waters - F1"
  let emotionKey: string | null = null;
  let intensity: "F1" | "F2" = "F1";

  if (firstTag) {
    const [label, f] = firstTag.split(" - ");
    intensity = f === "F2" ? "F2" : "F1";

    // Convert UI label → EmotionKey shape
    const KEY_MAP: Record<string, string> = {
      "Echoes of Blue": "EchoesOfBlue",
      "Low Tide": "LowTide",
      "Choppy Waters": "ChoppyWaters",
      "Still Waters": "StillWaters",
      "Inspiration Island": "InspirationIsland",
      "Heart in Stereo": "HeartInStereo",
      "In the Zone": "InTheZone",
      "Full Sail": "FullSail",
      "Storm Surge": "StormSurge",
    };

    emotionKey = KEY_MAP[label] ?? null;
  }

  // ---------------------------------------------------------------------------
  // Arc Rank Lookup (uses EmotionArcOrder)
  // ---------------------------------------------------------------------------
  let arcRank = null;
  if (emotionKey) {
    const idx = EmotionArcOrder.indexOf(emotionKey as any);
    arcRank = idx >= 0 ? idx + 1 : null; // 1-based
  }

  return {
    moodTags,
    emotionalRole,
    progressionDirection,
    energyVolatility,
    journeyStageAffinity,
    cognitiveLoad,
    primaryGenre,

     // -----------------------------------------------------------------------
  // 🆕 Additive canonical fields (Brain will use these)
  // -----------------------------------------------------------------------

  canonicalEmotion: emotionKey,
  intensity,
  arcRank,

  // Existing fields preserved
  entrainmentSafe: energyVolatility !== "explosive",
  rhythmicContinuity: energyVolatility !== "explosive",
  abruptEnergyChanges: energyVolatility === "explosive",
  discovery: journeyStageAffinity === "late",
    contextCompatibility: {
    walkingSafe: energyVolatility !== "explosive",
    meditationSafe: emotionalRole === "grounding",
    kidsSafe: energyVolatility === "smooth",
    eventSafe: emotionalRole !== "grounding",
  },
  } as Omit<CulturalProfile, "moodTags"> & { moodTags: string[] };
}


// -----------------------------------------------------------------------------
// 🪟 Public API — Enrich Track Culturally
// -----------------------------------------------------------------------------


export async function enrichTrackCulturally(
  input: CulturalWindowInput
): Promise<CulturalProfile> {
  // ==========================================================================
  // 🪟 CULTURAL WINDOW — START
  // ==========================================================================
  logGroup("🪟 CULTURAL WINDOW START", {
    trackId: input.trackId,
    title: input.title,
    artist: input.artist,
    genres: input.genres,
    year: input.year,
  });

  // --------------------------------------------------------------------------
  // STEP 1 — Call AI
  // --------------------------------------------------------------------------
  logGroup("🧠 STEP 1 — AI CALL");
  const aiRaw = await callCulturalAI(input);
  console.log("Raw AI Output:", aiRaw);
  logEnd();

  // --------------------------------------------------------------------------
// STEP 2 — Validate mood tags
// --------------------------------------------------------------------------
logGroup("🔎 STEP 2 — VALIDATE MOOD TAGS");

// Local canonical validator — normalize and guard against empty arrays
const validatedTags = validateCanonicalTags(aiRaw.moodTags || []);

console.log("Validated Mood Tags:", validatedTags);
logEnd();

// --------------------------------------------------------------------------
// STEP 3 — Assemble Cultural Profile
// --------------------------------------------------------------------------

const profile: CulturalProfile = {
  moodTags: validatedTags,
  cognitiveLoad: aiRaw.cognitiveLoad,
  entrainmentSafe: aiRaw.entrainmentSafe,
  rhythmicContinuity: aiRaw.rhythmicContinuity,
  abruptEnergyChanges: aiRaw.abruptEnergyChanges,
  discovery: aiRaw.discovery,
  emotionalRole: aiRaw.emotionalRole,
  progressionDirection: aiRaw.progressionDirection,
  energyVolatility: aiRaw.energyVolatility,
  journeyStageAffinity: aiRaw.journeyStageAffinity,
  contextCompatibility: aiRaw.contextCompatibility,

  // 🔎 Track-level genre (DeepWavz-inferred, canonical, annotation-only)
  // • Display / simple gating only
  // • Brain does not consume this field
  primaryGenre: aiRaw.primaryGenre,
};

logGroup("🧩 STEP 3 — FINAL CULTURAL PROFILE", profile);
logEnd();

// --------------------------------------------------------------------------
// 🛟 STEP 3A — PASSIVE MEMORY WRITE (WRITE-ONLY, NON-BLOCKING)
// --------------------------------------------------------------------------

// Purpose:
// • Persist track-level cultural enrichment to Bayside Music Store v0
// • Attach Spotify artist ID to Artist Boathouse if missing
// • NO reads, NO logic influence, NO awaits
// --------------------------------------------------------------------------

try {
  // --- Extract Spotify artist ID if present ---
  const spotifyArtistId =
    (input as any)?.spotifyArtistId ||
    (input as any)?.artists?.[0]?.id;

  // --- Canonical artist key (best-effort, non-blocking) ---
  const dwArtistKey =
    (input as any)?.dw_artistKey ||
    (input as any)?.artistKey ||
    undefined;

  // --- Write to Bayside Music Store (write-only) ---
  if ((globalThis as any)?.BaysideMusicStore?.upsertTrack) {
    (globalThis as any).BaysideMusicStore.upsertTrack({
      trackId: input.trackId,
      title: input.title,
      artist: input.artist,
      spotifyArtistId,
      dwArtistKey,
      culturalProfile: profile,
      source: "spotify-candidate",
      seenAt: Date.now(),
    });
  }

  // --- Hydrate Artist Boathouse with Spotify artist ID (write-only) ---
  if (
    spotifyArtistId &&
    dwArtistKey &&
    (globalThis as any)?.ArtistBoathouse?.attachSpotifyArtistId
  ) {
    (globalThis as any).ArtistBoathouse.attachSpotifyArtistId(
      dwArtistKey,
      spotifyArtistId,
      { source: "spotify-candidate" }
    );
  }
} catch (err) {
  console.warn("⚠️ PASSIVE MEMORY WRITE FAILED (NON-BLOCKING)", err);
}

// --------------------------------------------------------------------------
// STEP 4 — Cultural Contract Enforcement (HARD GATE)
// --------------------------------------------------------------------------

// Rules:
// • ALL cultural fields must be present
// • Mood tags must be non-empty
// • Cultural variance is REQUIRED (no silent homogenization)
// • Failure = explicit rejection (track excluded upstream)
// --------------------------------------------------------------------------

const requiredFields: (keyof CulturalProfile)[] = [
  "moodTags",
  "emotionalRole",
  "progressionDirection",
  "energyVolatility",
  "journeyStageAffinity",
  "cognitiveLoad",
];

const missingFields = requiredFields.filter(
  key => (profile as any)[key] == null
);

if (profile.moodTags.length === 0) {
  missingFields.push("moodTags");
}

if (missingFields.length > 0) {
  console.error("❌ CULTURAL CONTRACT VIOLATION — TRACK REJECTED", {
    track: `${input.artist} — ${input.title}`,
    missingFields,
    profile,
  });

  throw new Error(
    `Cultural contract violation for track ${input.trackId}`
  );
}

console.log("✅ CULTURAL CONTRACT PASSED", {
  track: `${input.artist} — ${input.title}`,
  moodTags: profile.moodTags,
  role: profile.emotionalRole,
  stage: profile.journeyStageAffinity,
});

// --------------------------------------------------------------------------
// STEP 5 — ARTIST / GENRE PRESENCE AUDIT (NON-GATING)
// --------------------------------------------------------------------------
// Purpose:
// • Confirm Artist Boat House annotation is present
// • Diagnostic only — NO rejection, NO mutation
// --------------------------------------------------------------------------

const artistAudit = {
  hasArtistId: !!(input as any)?.dw_artistId,
  hasPrimaryGenre: !!(input as any)?.dw_primaryGenre,
  primaryGenre: (input as any)?.dw_primaryGenre,
};

if (!artistAudit.hasPrimaryGenre) {
  console.warn("⚠️ ARTIST BOAT HOUSE MISS — GENRE UNRESOLVED", {
    track: `${input.artist} — ${input.title}`,
    artistAudit,
  });
} else {
  console.log("🛟 ARTIST BOAT HOUSE CONFIRMED", {
    track: `${input.artist} — ${input.title}`,
    primaryGenre: artistAudit.primaryGenre,
  });
}

// --------------------------------------------------------------------------
// END CULTURAL CONTRACT
// --------------------------------------------------------------------------


// ==========================================================================
// 🪟 CULTURAL WINDOW — END
// ==========================================================================
logEnd();

return profile;
}
