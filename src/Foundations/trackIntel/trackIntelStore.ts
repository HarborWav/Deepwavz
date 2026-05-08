// ============================================================================
// 🧠 DeepWavz Track Intelligence Store (v1.0)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Single source of truth for track & artist identity + meaning
//   • Stores Cultural Window output (emotion tags, cognitive traits)
//   • Stores measured audio features (energy, valence, tempo if available)
//   • Spotify / local / uploaded agnostic
//   • NO usage counters
//   • NO UI state
//   • NO playlist logic
//
// DESIGN PRINCIPLES:
//   • Identity is canonical (trackId / artistId)
//   • Meaning is stable, behavior is not (usage lives elsewhere)
//   • Safe to re-enrich, re-version, or rebuild
//
// Huber Protocol:
//   • New file
//   • Full-file return
//   • Block-replace safe
//   • Loud debug logging
// ============================================================================

import { EmotionTag } from "@/Foundations/emotions/emotionTags";

// -----------------------------------------------------------------------------
// 🎵 Core Types
// -----------------------------------------------------------------------------

export type TrackIdentity = {
  trackId: string;   // canonical (e.g. spotify:track:xxx, local:track:xxx)
  artistId: string;  // canonical (e.g. spotify:artist:xxx, local:artist:xxx)
  title: string;
  artistName: string;
  source: "spotify" | "local" | "upload";
};

export type TrackMeaning = {
  moodTags: EmotionTag[];
  cognitiveLoad: "low" | "medium" | "high";
  entrainmentSafe: boolean;
  rhythmicContinuity: boolean;
  abruptEnergyChanges: boolean;
  discovery: boolean;
};

export type TrackFeatures = {
  energy?: number;
  valence?: number;
  tempo?: number;
  popularity?: number;
};

export type TrackIntelRecord = {
  identity: TrackIdentity;
  meaning?: TrackMeaning;
  features?: TrackFeatures;

  // metadata
  enrichedAt?: number;     // timestamp
  enrichmentVersion?: string;
  createdAt: number;
  updatedAt: number;
};

// -----------------------------------------------------------------------------
// 🧪 DEV Logging Gate
// -----------------------------------------------------------------------------

const __DW_INTEL_LOGS__ =
  typeof window !== "undefined" && window.location.hostname === "localhost";

function log(label: string, payload?: any) {
  if (!__DW_INTEL_LOGS__) return;
  console.log(label, payload ?? "");
}

function logGroup(label: string) {
  if (!__DW_INTEL_LOGS__) return;
  console.group(label);
}

function logEnd() {
  if (!__DW_INTEL_LOGS__) return;
  console.groupEnd();
}

// -----------------------------------------------------------------------------
// 🗄️ In-Memory Store (v1)
// NOTE:
//   • Local-first for now
//   • Can later be backed by IndexedDB / file / server
// -----------------------------------------------------------------------------

const trackIntelMap = new Map<string, TrackIntelRecord>();

// -----------------------------------------------------------------------------
// 🔐 Invariant Guard
// -----------------------------------------------------------------------------

function assertIdentity(identity: TrackIdentity) {
  if (!identity.trackId || !identity.artistId) {
    throw new Error("TrackIntel invariant violation: missing canonical IDs");
  }
}

// -----------------------------------------------------------------------------
// 🧠 Public API
// -----------------------------------------------------------------------------

export const TrackIntelStore = {
  // ---------------------------------------------------------------------------
  // Ensure record exists (idempotent)
  // ---------------------------------------------------------------------------
  ensure(identity: TrackIdentity): TrackIntelRecord {
    assertIdentity(identity);

    const existing = trackIntelMap.get(identity.trackId);
    if (existing) return existing;

    const now = Date.now();

    const record: TrackIntelRecord = {
      identity,
      createdAt: now,
      updatedAt: now,
    };

    trackIntelMap.set(identity.trackId, record);

    log("🧠 TrackIntel ENSURE (new)", identity.trackId);

    return record;
  },

  // ---------------------------------------------------------------------------
  // Attach Cultural Meaning
  // ---------------------------------------------------------------------------
  attachMeaning(
    trackId: string,
    meaning: TrackMeaning,
    enrichmentVersion = "cultural-window-v1"
  ) {
    const record = trackIntelMap.get(trackId);
    if (!record) {
      console.warn("⚠️ TrackIntel attachMeaning: missing record", trackId);
      return;
    }

    record.meaning = meaning;
    record.enrichedAt = Date.now();
    record.enrichmentVersion = enrichmentVersion;
    record.updatedAt = Date.now();

    logGroup("🧠 TrackIntel ATTACH MEANING");
    log("Track:", record.identity.title);
    log("Mood Tags:", meaning.moodTags);
    log("Cognitive Load:", meaning.cognitiveLoad);
    logEnd();
  },

  // ---------------------------------------------------------------------------
  // Attach Measured Audio Features
  // ---------------------------------------------------------------------------
  attachFeatures(trackId: string, features: TrackFeatures) {
    const record = trackIntelMap.get(trackId);
    if (!record) {
      console.warn("⚠️ TrackIntel attachFeatures: missing record", trackId);
      return;
    }

    record.features = {
      ...record.features,
      ...features,
    };

    record.updatedAt = Date.now();

    log("🧠 TrackIntel ATTACH FEATURES", {
      trackId,
      features,
    });
  },

  // ---------------------------------------------------------------------------
  // Read APIs
  // ---------------------------------------------------------------------------
  get(trackId: string): TrackIntelRecord | undefined {
    return trackIntelMap.get(trackId);
  },

  getAll(): TrackIntelRecord[] {
    return Array.from(trackIntelMap.values());
  },

  has(trackId: string): boolean {
    return trackIntelMap.has(trackId);
  },

  // ---------------------------------------------------------------------------
  // Debug Utilities
  // ---------------------------------------------------------------------------
  debugDump() {
    logGroup("🧠 TrackIntel DEBUG DUMP");
    trackIntelMap.forEach((rec, id) => {
      console.log(id, rec);
    });
    logEnd();
  },

  // ---------------------------------------------------------------------------
  // Reset (DEV only)
  // ---------------------------------------------------------------------------
  _reset() {
    trackIntelMap.clear();
    log("🧠 TrackIntel RESET");
  },
};

// -----------------------------------------------------------------------------
// 🔏 File Integrity
// ----------------------------------------------------------------------------
// • Track meaning lives here
// • Usage lives elsewhere
// • Library references only
// • Brain reads, never writes
// ============================================================================

