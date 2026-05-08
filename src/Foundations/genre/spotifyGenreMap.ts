// -----------------------------------------------------------------------------
// DeepWavz → Spotify Genre Translation (SAFE)
// -----------------------------------------------------------------------------
// Purpose:
//   Translate canonical DeepWavz genres into Spotify-recognized
//   recommendation seed genres.
//
// Notes:
//   • Output values MUST be valid Spotify recommendation seed genres
//   • ONE seed per canonical genre (no arrays)
//   • This file contains NO Spotify API calls
//   • Safety > expressiveness (Brain handles nuance)
// -----------------------------------------------------------------------------

export const SPOTIFY_GENRE_MAP: Record<string, string> = {
  // Rock family
  "Rock": "rock",
  "Classic Rock": "rock",
  "Alt Rock": "indie",
  "Metal": "metal",

  // Pop / Electronic
  "Pop / Electronic": "pop",
  "Electronic": "electronic",

  // Hip Hop / R&B
  "Hip Hop / R&B": "hip-hop",

  // Acoustic / Roots
  "Folk / Country": "folk",
  "Country": "country",

  // Jazz / Blues
  "Jazz / Blues": "blues",

  // Ambient / Focus
  "New Age": "chill",
  "Easy Listening": "chill",

  // Funk / Soul
  "Funk / Soul": "soul",

  // World / Reggae (collapsed UI → Spotify-safe)
  "World / Reggae": "reggae",

  // Classical
  "Classical / Score": "classical",

  // Meta (neutral, Spotify-safe)
  "Meta": "electronic",

  // Safety fallback
  "Other": "pop",
};

// -----------------------------------------------------------------------------
// Helper: canonical → Spotify seed (guarded, single)
// -----------------------------------------------------------------------------

export function mapCanonicalGenreToSpotifySeed(
  canonicalGenres?: string | string[]
): string[] {
  if (!canonicalGenres) return [];

  const list = Array.isArray(canonicalGenres)
    ? canonicalGenres
    : [canonicalGenres];

  return list
    .map(g => SPOTIFY_GENRE_MAP[g])
    .filter((g): g is string => typeof g === "string");
}

