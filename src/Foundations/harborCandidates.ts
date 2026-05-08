// 🌊 harborCandidates.ts — Spotify candidate normalization + diagnostics
// 🕓 Dec 17, 2025 — Harbor Keystone Phase A
// -----------------------------------------------------------------------------
// Purpose:
//  • Normalize raw Spotify tracks into DeepWavz-safe Track objects
//  • Provide diagnostics so playlistBuilder_active can enforce "no fallback"
// -----------------------------------------------------------------------------

export type DeepWavzTrack = {
  title: string;
  artist?: string;
  album?: string;
  duration?: number;

  // Spotify-only fields
  spotifyUri?: string;
  spotifyId?: string;
  spotifyPreviewUrl?: string;
  spotifyImageUrl?: string;

  // Optional metadata
  popularity?: number;
  explicit?: boolean;
  source?: "spotify" | "local";
};

export type HarborDiagnostics = {
  requestedLimit?: number;
  receivedRaw?: number;
  normalized?: number;
  dropped?: number;

  dropReasons: {
    missingTitle: number;
    missingArtist: number;
    missingUri: number;
    duplicateUri: number;
    other: number;
  };

  sample?: {
    firstUris: string[];
    firstTitles: string[];
    firstArtists: string[];
  };
};

export type HarborCandidateResult = {
  source: "spotify";
  candidates: DeepWavzTrack[];
  diagnostics: HarborDiagnostics;
};

type RawSpotifyTrack = any;

/** Safe string trim */
function s(v: any): string {
  return typeof v === "string" ? v.trim() : "";
}

/** Safe number */
function n(v: any): number | undefined {
  const x = typeof v === "number" ? v : Number(v);
  return Number.isFinite(x) ? x : undefined;
}

/**
 * Normalize Spotify API "track" objects into DeepWavzTrack[].
 * Accepts either:
 *  • { items: [...] } shapes (search results)
 *  • playlist/tracks shapes (items[].track)
 *  • already-flat track arrays
 */
export function normalizeSpotifyCandidates(
  raw: RawSpotifyTrack[] | { items?: any[] } | null | undefined,
  opts?: { requestedLimit?: number }
): HarborCandidateResult {
  const diagnostics: HarborDiagnostics = {
    requestedLimit: opts?.requestedLimit,
    receivedRaw: 0,
    normalized: 0,
    dropped: 0,
    dropReasons: {
      missingTitle: 0,
      missingArtist: 0,
      missingUri: 0,
      duplicateUri: 0,
      other: 0,
    },
    sample: { firstUris: [], firstTitles: [], firstArtists: [] },
  };

  // 1) Flatten possible shapes into a list of track-like objects
  let list: any[] = [];
  if (!raw) list = [];
  else if (Array.isArray(raw)) list = raw;
  else if (Array.isArray(raw.items)) list = raw.items;
  else list = [];

  diagnostics.receivedRaw = list.length;

  // 2) Spotify responses often nest track at item.track
  const trackLikes = list
    .map((it) => (it && it.track ? it.track : it))
    .filter(Boolean);

  const seen = new Set<string>();
  const out: DeepWavzTrack[] = [];

  for (const t of trackLikes) {
    try {
      const title = s(t?.name);
      const artist = s(t?.artists?.[0]?.name) || s(t?.artist);
      const album = s(t?.album?.name) || s(t?.album);
      const uri = s(t?.uri);
      const id = s(t?.id);
      const duration = n(t?.duration_ms) ? Math.round((t.duration_ms as number) / 1000) : n(t?.duration);

      // images: prefer first (largest) if present
      const img = s(t?.album?.images?.[0]?.url) || s(t?.images?.[0]?.url);
      const preview = s(t?.preview_url);

      // Drop rules (strict)
      if (!title) {
        diagnostics.dropped++;
        diagnostics.dropReasons.missingTitle++;
        continue;
      }
      if (!artist) {
        diagnostics.dropped++;
        diagnostics.dropReasons.missingArtist++;
        continue;
      }
      if (!uri) {
        diagnostics.dropped++;
        diagnostics.dropReasons.missingUri++;
        continue;
      }
      if (seen.has(uri)) {
        diagnostics.dropped++;
        diagnostics.dropReasons.duplicateUri++;
        continue;
      }
      seen.add(uri);

      out.push({
        title,
        artist,
        album: album || undefined,
        duration: duration || undefined,
        spotifyUri: uri,
        spotifyId: id || undefined,
        spotifyPreviewUrl: preview || undefined,
        spotifyImageUrl: img || undefined,
        popularity: n(t?.popularity),
        explicit: typeof t?.explicit === "boolean" ? t.explicit : undefined,
        source: "spotify",
      });

      if (diagnostics.sample && diagnostics.sample.firstUris.length < 5) {
        diagnostics.sample.firstUris.push(uri);
        diagnostics.sample.firstTitles.push(title);
        diagnostics.sample.firstArtists.push(artist);
      }
    } catch {
      diagnostics.dropped++;
      diagnostics.dropReasons.other++;
    }
  }

  diagnostics.normalized = out.length;

  return {
    source: "spotify",
    candidates: out,
    diagnostics,
  };
}
