// -----------------------------------------------------------------------------
// 🌊 DeepWavz — Artist Registry (Step 3.1)
// -----------------------------------------------------------------------------
// Purpose:
//   • Load Artist Anchors (Tier A, later Tier B)
//   • Normalize artist identity (Spotify IDs/URIs)
//   • Attach artist anchor metadata to tracks (annotation only)
// Contract:
//   • DOES NOT order tracks
//   • DOES NOT gate artists (Dry Dock is separate)
//   • DOES NOT do preferences or age (later steps)
// -----------------------------------------------------------------------------

import anchorsRaw from "@/data/artistAnchors.json";

export type EmotionState =
  | "Echoes of Blue"
  | "Low Tide"
  | "Choppy Waters"
  | "Still Waters"
  | "Inspiration Island"
  | "Heart in Stereo"
  | "In the Zone"
  | "Full Sail"
  | "Storm Surge"
  | "Neutral";

export type ArtistAnchor = {
  name?: string;

  // Primary emotional “home” state for this artist (coarse, explainable)
  primaryState: EmotionState;

  // Directional activation tendency only: -1 down / 0 neutral / +1 up
  intensityBias: -1 | 0 | 1;

  // Emotional bandwidth (0 = narrow & consistent, 1 = wide range)
  volatility: number; // 0..1

  // Certainty that the primaryState is a good default (0..1)
  confidence: number; // 0..1
};

type AnchorMap = Record<string, ArtistAnchor>;

// anchorsRaw is a JSON object keyed by spotify:artist:<id>
const ANCHORS: AnchorMap = (anchorsRaw || {}) as AnchorMap;

const DEFAULT_ANCHOR: ArtistAnchor = {
  primaryState: "Neutral",
  intensityBias: 0,
  volatility: 0.5,
  confidence: 0.5,
};

function clamp01(n: any, fallback = 0.5): number {
  const x = Number(n);
  if (!Number.isFinite(x)) return fallback;
  return Math.max(0, Math.min(1, x));
}

function clampBias(n: any): -1 | 0 | 1 {
  const x = Number(n);
  if (x >= 0.5) return 1;
  if (x <= -0.5) return -1;
  return 0;
}

/**
 * Normalize anything we might receive into a canonical Spotify artist URI.
 * Accepts:
 *   • "spotify:artist:<id>"
 *   • "<id>"
 *   • "https://open.spotify.com/artist/<id>"
 */
export function normalizeArtistId(input?: string | null): string | null {
  if (!input) return null;

  const s = String(input).trim();
  if (!s) return null;

  if (s.startsWith("spotify:artist:")) return s;

  // open.spotify.com URL
  const m = s.match(/open\.spotify\.com\/artist\/([A-Za-z0-9]+)/i);
  if (m?.[1]) return `spotify:artist:${m[1]}`;

  // raw id
  if (/^[A-Za-z0-9]{10,}$/.test(s)) return `spotify:artist:${s}`;

  return null;
}

/**
 * Lookup an anchor for a given artist (safe defaults).
 */
export function getArtistAnchor(artistId?: string | null): ArtistAnchor {
  const key = normalizeArtistId(artistId);
  if (!key) return DEFAULT_ANCHOR;

  const a = ANCHORS[key];
  if (!a) return DEFAULT_ANCHOR;

  return {
    name: a.name,
    primaryState: (a.primaryState || DEFAULT_ANCHOR.primaryState) as EmotionState,
    intensityBias: clampBias(a.intensityBias),
    volatility: clamp01(a.volatility, DEFAULT_ANCHOR.volatility),
    confidence: clamp01(a.confidence, DEFAULT_ANCHOR.confidence),
  };
}

/**
 * Track shape is intentionally loose: we only need artist identity.
 * Supports:
 *  • track.artistId
 *  • track.artistIds[]
 *  • track.artists[] with { id } or { uri } or string
 */
export type TrackLike = Record<string, any>;

function extractPrimaryArtistId(track: TrackLike): string | null {
  // Common: track.artistId (preferred)
  const direct = normalizeArtistId(track?.artistId);
  if (direct) return direct;

  // Common: track.artistIds: string[]
  if (Array.isArray(track?.artistIds) && track.artistIds.length > 0) {
    const first = normalizeArtistId(track.artistIds[0]);
    if (first) return first;
  }

  // Common: track.artists
  if (Array.isArray(track?.artists) && track.artists.length > 0) {
    const a0 = track.artists[0];
    if (typeof a0 === "string") return normalizeArtistId(a0);
    if (a0?.uri) return normalizeArtistId(a0.uri);
    if (a0?.id) return normalizeArtistId(a0.id);
  }

  return null;
}

/**
 * Annotate a track with DeepWavz anchor metadata.
 * This is pure annotation — does not alter ordering or eligibility.
 */
export function annotateTrackWithArtistMeta<T extends TrackLike>(track: T): T & {
  dw_artistId: string | null;
  dw_anchorState: EmotionState;
  dw_anchorIntensityBias: -1 | 0 | 1;
  dw_anchorVolatility: number;
  dw_anchorConfidence: number;
} {
  const artistId = extractPrimaryArtistId(track);
  const anchor = getArtistAnchor(artistId);

  return {
    ...(track as any),
    dw_artistId: artistId,
    dw_anchorState: anchor.primaryState,
    dw_anchorIntensityBias: anchor.intensityBias,
    dw_anchorVolatility: anchor.volatility,
    dw_anchorConfidence: anchor.confidence,
  };
}
