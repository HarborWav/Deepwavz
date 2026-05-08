// 🛟 DeepWavz — Artist Boat House (Authority Wrapper)
// -----------------------------------------------------------------------------
// Purpose:
// • Provide authoritative artist + genre lookup
// • Wrap static JSON data
// • Expose annotation helpers for pipeline use
//
// Huber Protocol:
// • Read-only data (extended with write-behind persistence)
// • No async
// -----------------------------------------------------------------------------

import raw from "./artist_boathouse.v1.json";

type ArtistBoatHouseEntry = {
  artistKey: string;
  name: string;
  primaryGenre: string;
  secondaryGenres?: string[];
  culturalNotes?: string[];

  // 🔐 Spotify hydration (persisted)
  spotifyArtistId?: string;
};

// -----------------------------------------------------------------------------
// Normalization (NO GUESSING — deterministic only)
// -----------------------------------------------------------------------------

function normalizeArtistName(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function makeArtistKeyFromName(name: string): string {
  const slug = normalizeArtistName(name).replace(/\s+/g, "-");
  return `dw:artist:${slug}`;
}

// -----------------------------------------------------------------------------
// RAW DATA (static JSON)
// -----------------------------------------------------------------------------

//const RAW_OBJECT = raw as Record<string, ArtistBoatHouseEntry>;

// -----------------------------------------------------------------------------
// RAW DATA (static JSON)
// -----------------------------------------------------------------------------

type ArtistBoatHouseSchema = {
  artists: ArtistBoatHouseEntry[];
};

const RAW_OBJECT = raw as ArtistBoatHouseSchema;

// -----------------------------------------------------------------------------
// 🔑 NAME INDEX (authoritative, normalized)
// -----------------------------------------------------------------------------

const BOAT_HOUSE_BY_NAME: Record<string, ArtistBoatHouseEntry> = {};
const BOAT_HOUSE_BY_KEY: Record<string, ArtistBoatHouseEntry> = {};

// Initialize from static JSON
for (const entry of RAW_OBJECT.artists ?? []) {
  if (!entry?.name) continue;

  // Ensure deterministic artistKey always exists
  if (!entry.artistKey) {
    entry.artistKey = makeArtistKeyFromName(entry.name);
  }

  const nameKey = normalizeArtistName(entry.name);

  BOAT_HOUSE_BY_NAME[nameKey] = entry;
  BOAT_HOUSE_BY_KEY[entry.artistKey] = entry;
}

// -----------------------------------------------------------------------------
// 🔐 PERSISTENCE (localStorage, write-behind)
// -----------------------------------------------------------------------------

const STORAGE_KEY = "dw_artist_boathouse_spotify_ids";

// Load persisted Spotify IDs on init
try {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const parsed = JSON.parse(stored) as Record<string, string>;
    for (const entry of Object.values(BOAT_HOUSE_BY_NAME)) {
      if (parsed[entry.artistKey]) {
        entry.spotifyArtistId = parsed[entry.artistKey];
      }
    }
  }
} catch {
  // silent
}

// Persist Spotify IDs (idempotent)
function persistSpotifyIds() {
  try {
    const out: Record<string, string> = {};
    for (const entry of Object.values(BOAT_HOUSE_BY_NAME)) {
      if (entry.spotifyArtistId) {
        out[entry.artistKey] = entry.spotifyArtistId;
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(out));
  } catch {
    // silent
  }
}

// -----------------------------------------------------------------------------
// Lookup (by display name)
// -----------------------------------------------------------------------------


export function getArtistBoatHouseEntry(
  artistName?: string | null
): ArtistBoatHouseEntry | null {
  if (!artistName) return null;

  const key = normalizeArtistName(artistName);
  return BOAT_HOUSE_BY_NAME[key] ?? null;
}

// -----------------------------------------------------------------------------
// 🔑 Canonical Artist Key Resolver
// -----------------------------------------------------------------------------

export function resolveArtistKey(artistInput: string): string {
  if (artistInput.startsWith("dw:artist:")) {
    return artistInput;
  }
  return makeArtistKeyFromName(artistInput);
}

// -----------------------------------------------------------------------------
// Spotify Artist ID accessors (EXPANDABLE — FIXED)
// -----------------------------------------------------------------------------

export function getSpotifyArtistId(
  artistKey: string
): string | undefined {
  for (const entry of Object.values(BOAT_HOUSE_BY_NAME)) {
    if (entry.artistKey === artistKey) {
      return entry.spotifyArtistId;
    }
  }
  return undefined;
}

export function attachSpotifyArtistId(
  artistKey: string,
  spotifyArtistId: string
): void {
  // Try to find existing entry
  for (const entry of Object.values(BOAT_HOUSE_BY_NAME)) {
    if (entry.artistKey === artistKey) {
      if (!entry.spotifyArtistId) {
        entry.spotifyArtistId = spotifyArtistId;
        persistSpotifyIds();
      }
      return;
    }
  }

  // -------------------------------------------------------------------------
  // ✅ NEW: CREATE STUB ENTRY (DETERMINISTIC, WRITE-ONLY)
  // -------------------------------------------------------------------------

  const nameFromKey = artistKey.replace("dw:artist:", "").replace(/-/g, " ");

  const stub: ArtistBoatHouseEntry = {
    artistKey,
    name: nameFromKey,
    primaryGenre: "unknown",
    secondaryGenres: [],
    culturalNotes: [],
    spotifyArtistId,
  };

  BOAT_HOUSE_BY_NAME[normalizeArtistName(nameFromKey)] = stub;
  persistSpotifyIds();
}

// -----------------------------------------------------------------------------
// Annotation helper (used by Cultural Window)
// -----------------------------------------------------------------------------

export function annotateTrackWithArtistBoatHouse<T extends object>(
  track: T & { artist?: string; primaryGenre?: string }
): T & {
  dw_primaryGenre?: string;
  dw_secondaryGenres?: string[];
  dw_artistKey?: string;
} {
  if (!track.artist || typeof track.artist !== "string") return track;

  const entry = getArtistBoatHouseEntry(track.artist);

  if (
    !entry ||
    typeof entry !== "object" ||
    typeof entry.primaryGenre !== "string"
  ) {
    return track;
  }

  // -------------------------------------------------------------------------
  // 🛑 GUARD — DO NOT OVERWRITE TRACK-LEVEL GENRE
  // -------------------------------------------------------------------------
  if (track.primaryGenre && entry.primaryGenre === "unknown") {
    return track;
  }

  return {
    ...track,
    dw_primaryGenre: entry.primaryGenre,
    dw_secondaryGenres: Array.isArray(entry.secondaryGenres)
      ? entry.secondaryGenres
      : [],
    dw_artistKey:
      typeof entry.artistKey === "string" ? entry.artistKey : undefined,
  };
}
