// 🛟 DeepWavz — Bay / Track Intel Store
// -----------------------------------------------------------------------------
// Purpose:
// • Write-only observational store for track-level intelligence
// • Accumulates evidence over time (appearance, usage, feedback-ready)
// • NO reads, NO decisions, NO influence on builder or seeding (yet)
//
// Huber Protocol:
// • Additive only
// • Safe Mode
// • Single exported call
// • Future-ready fields allowed
// -----------------------------------------------------------------------------

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

export type TrackIntelRecord = {
  trackId: string;                 // Spotify track id (primary key)
  title?: string;
  artistName?: string;
  artistKey?: string;              // dw:artist:<slug>
  spotifyArtistId?: string;

  // Observational counters
  appearanceCount: number;         // how many times surfaced in candidates
  lastSeenAt: number;              // timestamp (ms)

  // Cultural enrichment (write-through from existing pipeline)
  emotionalRole?: string;
  journeyStageAffinity?: string;
  moodTags?: string[];

  // Context hints (future use)
  contextsSeen?: string[];         // e.g. gym, beach, focus
  activitiesSeen?: string[];

  // User interaction placeholders (future wiring)
  playCount?: number;
  skipCount?: number;
  likeCount?: number;
  dislikeCount?: number;

  // Freeform expansion
  notes?: string[];
};

// -----------------------------------------------------------------------------
// STORAGE
// -----------------------------------------------------------------------------

const STORAGE_KEY = "dw_bay_track_intel_v1";

type TrackIntelStore = Record<string, TrackIntelRecord>;

let STORE: TrackIntelStore = {};

// -----------------------------------------------------------------------------
// INIT — LOAD PERSISTED STORE (BEST-EFFORT)
// -----------------------------------------------------------------------------

try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    STORE = JSON.parse(raw) as TrackIntelStore;
  }
} catch {
  STORE = {};
}

// -----------------------------------------------------------------------------
// PERSIST (IDEMPOTENT, WRITE-ONLY)
// -----------------------------------------------------------------------------

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(STORE));
  } catch {
    // silent — observational only
  }
}

// -----------------------------------------------------------------------------
// ✅ SINGLE EXPORTED ENTRY POINT
// -----------------------------------------------------------------------------

export function observeTrackAppearance(input: {
  trackId: string;
  title?: string;
  artistName?: string;
  artistKey?: string;
  spotifyArtistId?: string;

  emotionalRole?: string;
  journeyStageAffinity?: string;
  moodTags?: string[];

  context?: string;
  activity?: string;
}): void {
  if (!input?.trackId) return;

  const now = Date.now();
  const existing = STORE[input.trackId];

  if (!existing) {
    STORE[input.trackId] = {
      trackId: input.trackId,
      title: input.title,
      artistName: input.artistName,
      artistKey: input.artistKey,
      spotifyArtistId: input.spotifyArtistId,

      appearanceCount: 1,
      lastSeenAt: now,

      emotionalRole: input.emotionalRole,
      journeyStageAffinity: input.journeyStageAffinity,
      moodTags: input.moodTags ?? [],

      contextsSeen: input.context ? [input.context] : [],
      activitiesSeen: input.activity ? [input.activity] : [],

      playCount: 0,
      skipCount: 0,
      likeCount: 0,
      dislikeCount: 0,

      notes: [],
    };

    persist();
    return;
  }

  // -------------------------------------------------------------
  // UPDATE EXISTING RECORD (NO DECISIONS)
  // -------------------------------------------------------------

  existing.appearanceCount += 1;
  existing.lastSeenAt = now;

  if (input.emotionalRole) existing.emotionalRole = input.emotionalRole;
  if (input.journeyStageAffinity)
    existing.journeyStageAffinity = input.journeyStageAffinity;

  if (Array.isArray(input.moodTags)) {
    const merged = new Set([...(existing.moodTags ?? []), ...input.moodTags]);
    existing.moodTags = Array.from(merged);
  }

  if (input.context) {
    existing.contextsSeen = Array.from(
      new Set([...(existing.contextsSeen ?? []), input.context])
    );
  }

  if (input.activity) {
    existing.activitiesSeen = Array.from(
      new Set([...(existing.activitiesSeen ?? []), input.activity])
    );
  }

  persist();
}

// -----------------------------------------------------------------------------
// 🧭 BAY MODEL NOTES (LOCKED)
// -----------------------------------------------------------------------------
//
// • This store observes reality; it does not shape it
// • No reads are allowed from this file (by design)
// • Builder influence comes later via explicit framing decisions
// • Artist Boat House remains ARTIST-authoritative
// • Bay remains TRACK-authoritative
//
// Any future expansion MUST:
// • Preserve write-only semantics
// • Avoid feedback loops
// • Be explicitly wired by the builder (never implicit)
//
// -----------------------------------------------------------------------------
