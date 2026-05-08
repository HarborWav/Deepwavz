// 🌊 harborConfig.ts — DeepWavz / Harbor Engine Global Tuning
// -----------------------------------------------------------------------------
// Purpose:
//   Single, centralized place to control how Harbor Engine builds playlists
//   for BOTH local and streaming modes. Adjust numbers here to tune behavior
//   without editing the core playlist builder logic.
//
// Design:
//   • All values are "soft" knobs, not hard-coded in the engine
//   • Each section has clear objective + effect of raising/lowering values
//   • Expected outcomes are documented so future tuning is safe + explainable
//
// Usage (current codebase):
//   • Spotify builder imports:   import { harborConfig } from "@/Foundations/harborConfig";
//   • Local builder (today) still uses internal constants, but this is future-ready.
// -----------------------------------------------------------------------------

export type Percent = number;
export type Popularity = number;
export type Score = number;

// -----------------------------------------------------------------------------
// 🎚 Discovery Config
// -----------------------------------------------------------------------------

export interface DiscoveryBandConfig {
  minDiscovery: Percent;
  maxDiscovery: Percent;
  minPopularity: Popularity;
}

export interface DiscoveryConfig {
  minPopularityAbsolute: Popularity;
  bands: DiscoveryBandConfig[];
}

export const DISCOVERY_CONFIG: DiscoveryConfig = {
  // Global “no trash” limit. Below this popularity, tracks are banned
  // unless a future SuperSong override says otherwise.
  minPopularityAbsolute: 50,

  bands: [
    {
      // Low discovery → very familiar + safe
      minDiscovery: 0,
      maxDiscovery: 69,
      minPopularity: 70,
    },
    {
      // Medium discovery → some deeper cuts allowed
      minDiscovery: 70,
      maxDiscovery: 89,
      minPopularity: 60,
    },
    {
      // High discovery → more adventurous but still reasonable
      minDiscovery: 90,
      maxDiscovery: 100,
      minPopularity: 50,
    },
  ],
};

// -----------------------------------------------------------------------------
// ❤️ Familiarity vs Popularity
// -----------------------------------------------------------------------------

export interface FamiliarityWeights {
  popularityWeight: number;
  familiarityWeight: number;

  components: {
    playCount: number;
    completionRate: number;
    thumbsUpOrFavorite: number;
    playlistAppearances: number;
    skipPenalty: number;
    remixPenalty: number;
  };
}

export const FAMILIARITY_WEIGHTS_LOCAL: FamiliarityWeights = {
  popularityWeight: 0.4,
  familiarityWeight: 0.6, // Local library → more personality

  components: {
    playCount: 1.0,
    completionRate: 1.0,
    thumbsUpOrFavorite: 1.4,
    playlistAppearances: 0.8,
    skipPenalty: 1.0,
    remixPenalty: 1.2,
  },
};

export const FAMILIARITY_WEIGHTS_STREAMING: FamiliarityWeights = {
  popularityWeight: 0.6,  // Streaming → stronger global signal
  familiarityWeight: 0.4,

  components: {
    playCount: 0.8,
    completionRate: 1.0,
    thumbsUpOrFavorite: 1.4,
    playlistAppearances: 1.0,
    skipPenalty: 1.2,
    remixPenalty: 1.5,
  },
};

// -----------------------------------------------------------------------------
// ⛔ Skip / Remix Penalties
// -----------------------------------------------------------------------------

export interface RemixPenaltyCurveEntry {
  remixCount: number;
  deltaScore: Score;
}

export interface SkipRemixConfig {
  skipPenaltyPerEvent: Score;
  remixCurve: RemixPenaltyCurveEntry[];
  remixToDryDockThreshold: number;
}

export const SKIP_REMIX_CONFIG: SkipRemixConfig = {
  // Each skip during playback
  skipPenaltyPerEvent: -6,

  // Incremental penalties for remixing the SAME track across journeys
  remixCurve: [
    { remixCount: 1, deltaScore: -2 },
    { remixCount: 2, deltaScore: -3 },
    { remixCount: 3, deltaScore: -5 },
    { remixCount: 4, deltaScore: -8 },
    // 5+ → handled by remixToDryDockThreshold
  ],

  remixToDryDockThreshold: 5,
};

// -----------------------------------------------------------------------------
// 🔁 Repetition Rules
// -----------------------------------------------------------------------------

export interface ReuseThresholds {
  minPlaylistsBetweenReusesBase: number;
  earlyReuseWindowTight: number;
  earlyReuseWindowLoose: number;
  earlyReuseThresholdStrong: number;
  earlyReuseThresholdModerate: number;
}

export interface DiscoveryReuseProfile {
  minDiscovery: Percent;
  maxDiscovery: Percent;
  cooldownMultiplier: number;
  strongOffset: number;
  moderateOffset: number;
}

export interface RepetitionRules {
  base: ReuseThresholds;
  byDiscovery: DiscoveryReuseProfile[];
}

export interface RepetitionConfig {
  local: RepetitionRules;
  streaming: RepetitionRules;
}

export const REPETITION_CONFIG: RepetitionConfig = {
  local: {
    base: {
      minPlaylistsBetweenReusesBase: 3,
      earlyReuseWindowTight: 5,
      earlyReuseWindowLoose: 8,
      earlyReuseThresholdStrong: 0.90,
      earlyReuseThresholdModerate: 0.82,
    },
    byDiscovery: [
      {
        // Low discovery → more reuse allowed
        minDiscovery: 0,
        maxDiscovery: 69,
        cooldownMultiplier: 0.7,
        strongOffset: -0.02,
        moderateOffset: -0.02,
      },
      {
        // Medium discovery → balanced
        minDiscovery: 70,
        maxDiscovery: 89,
        cooldownMultiplier: 1.0,
        strongOffset: 0,
        moderateOffset: 0,
      },
      {
        // High discovery → more variety, less reuse
        minDiscovery: 90,
        maxDiscovery: 100,
        cooldownMultiplier: 1.3,
        strongOffset: +0.03,
        moderateOffset: +0.03,
      },
    ],
  },

  streaming: {
    base: {
      // Roughly “once every ~7 playlists” but flexible for perfect fits
      minPlaylistsBetweenReusesBase: 5,
      earlyReuseWindowTight: 7,
      earlyReuseWindowLoose: 10,
      earlyReuseThresholdStrong: 0.92,
      earlyReuseThresholdModerate: 0.85,
    },
    byDiscovery: [
      {
        // Low discovery → comfort / familiar allowed more
        minDiscovery: 0,
        maxDiscovery: 69,
        cooldownMultiplier: 0.8,
        strongOffset: -0.02,
        moderateOffset: -0.02,
      },
      {
        // Medium discovery → balanced
        minDiscovery: 70,
        maxDiscovery: 89,
        cooldownMultiplier: 1.0,
        strongOffset: 0,
        moderateOffset: 0,
      },
      {
        // High discovery → strict anti-repetition
        minDiscovery: 90,
        maxDiscovery: 100,
        cooldownMultiplier: 1.4,
        strongOffset: +0.04,
        moderateOffset: +0.04,
      },
    ],
  },
};



// -----------------------------------------------------------------------------
// 🎧 Phase 1 — Artist Pool Cooldown (Upstream Bias Dampening)
// -----------------------------------------------------------------------------
// Purpose:
// • Reduce Spotify over-injection of recently used artists
// • Apply BEFORE Brain ordering
// • Soft, duration-aware, discovery-aware
// • Safety-first: never starve candidate pool
// -----------------------------------------------------------------------------

export interface ArtistPoolCooldownConfig {
  minCandidatePool: number;
  minPostCooldownPool: number;
  fullRelaxMinutes: number;
  maxStrength: number;
  allowSoftReentry: boolean;
}

export const ARTIST_POOL_COOLDOWN: ArtistPoolCooldownConfig = {
  // Minimum number of candidates required before cooldown activates
  minCandidatePool: 60,

  // Minimum pool size after cooldown (fallback safety)
  minPostCooldownPool: 40,

  // Playlist duration (minutes) at which cooldown fully relaxes
  fullRelaxMinutes: 90,

  // Maximum suppression strength at short durations (0–1)
  maxStrength: 0.85,

  // Allow soft reintroduction of recent artists
  allowSoftReentry: true,
};



// -----------------------------------------------------------------------------
// 🌟 SuperSong Radar (CORRECTED NAME)
// -----------------------------------------------------------------------------

export interface SuperSongCriteria {
  enabled: boolean;
  recentDays: number;
  minEditorialPlaylists: number;
  minVelocityScore: number;
  minEmotionalFit: number;
  minDiscoveryToAllow: Percent;
  allowBelowGlobalFloor: boolean;
  minPopularityForSuperSong: Popularity;
}

export const SUPERSONG_CRITERIA: SuperSongCriteria = {
  enabled: true,

  // Very new tracks only
  recentDays: 14,
  minEditorialPlaylists: 2,
  minVelocityScore: 0.75,
  minEmotionalFit: 0.85,

  // Only when the user is moderately open
  minDiscoveryToAllow: 60,

  // Can bypass global floor, but never below this
  allowBelowGlobalFloor: true,
  minPopularityForSuperSong: 30,
};

// -----------------------------------------------------------------------------
// 🌐 Core Harbor Config (base object for both engines)
// -----------------------------------------------------------------------------

export interface HarborConfig {
  discovery: DiscoveryConfig;
  familiarityLocal: FamiliarityWeights;
  familiarityStreaming: FamiliarityWeights;
  skipRemix: SkipRemixConfig;
  repetition: RepetitionConfig;
  superSong: SuperSongCriteria;
}

// This is your “pure” structured config object.
export const HARBOR_CONFIG: HarborConfig = {
  discovery: DISCOVERY_CONFIG,
  familiarityLocal: FAMILIARITY_WEIGHTS_LOCAL,
  familiarityStreaming: FAMILIARITY_WEIGHTS_STREAMING,
  skipRemix: SKIP_REMIX_CONFIG,
  repetition: REPETITION_CONFIG,
  superSong: SUPERSONG_CRITERIA,
};

// -----------------------------------------------------------------------------
// 🧩 Compatibility Layer for Current Spotify HarborEngine
// -----------------------------------------------------------------------------
// The Spotify builder expects some additional convenience fields:
//
//   cfg.discovery.lowDiscoveryMax
//   cfg.discovery.highDiscoveryMin
//   cfg.popularity.midCutoff / highCutoff / hardMin
//   cfg.repetition.maxSafeUses
//   cfg.supersongs.baseBoost
//   cfg.weights.spotify.{moodFit, genreFit, ...}
//
// To avoid crashes and keep tuning centralized, we export `harborConfig`
// as HARBOR_CONFIG plus these extra derived fields.
// -----------------------------------------------------------------------------

// Popularity knobs used by computePopularityScore
const POPULARITY_CONFIG = {
  hardMin: 50,  // matches DISCOVERY_CONFIG.minPopularityAbsolute
  midCutoff: 60,
  highCutoff: 80,
};

// Weights used by scoreTrack for Spotify
const SPOTIFY_WEIGHTS = {
  moodFit: 0.40,
  genreFit: 0.15,
  familiarity: 0.15,
  popularity: 0.12,
  novelty: 0.10,
  repetitionGuard: 0.05,
  supersongBoost: 0.03,
};

// This is the object actually imported by the Spotify HarborEngine.
export const harborConfig = {
  ...HARBOR_CONFIG,

  // Add discovery helper thresholds expected by the engine
  discovery: {
    ...HARBOR_CONFIG.discovery,
    // Used by getDiscoveryBucket / computeFamiliarityScore
    lowDiscoveryMax: 30,
    highDiscoveryMin: 70,
  },

  // Popularity tuning used by computePopularityScore
  popularity: POPULARITY_CONFIG,

  // Simple repetition guard used by computeRepetitionGuardScore
  repetition: {
    ...HARBOR_CONFIG.repetition,
    // Max “safe” recent uses before we start hard-penalizing
    maxSafeUses: 3,
  },

  // Supersong helper used by computeSupersongBoost
  supersongs: {
    baseBoost: 0.5,
  },

  // Scoring weights used by scoreTrack()
  weights: {
    spotify: SPOTIFY_WEIGHTS,
  },
} as const;
