// 🌊 spotifyCandidateSurfaces.ts
// -----------------------------------------------------------------------------
// DeepWavz — Spotify Candidate Surfaces (Editorial & Mood Based)
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol:
// • NEW FILE ONLY
// • No changes to builders, PSRA, App, or playback
// • Spotify-approved surfaces ONLY
// -----------------------------------------------------------------------------
//
// Purpose:
//   Provide a stable, Spotify-supported source of candidate tracks
//   based on editorial & mood playlists.
//
// This file deliberately avoids:
//   • /recommendations
//   • custom seed math
//   • brittle algorithmic endpoints
//
// -----------------------------------------------------------------------------

import { spotifyGET } from "@/Integrations/spotifyWebAPI";

export type SpotifyCandidateTrack = {
  id: string;
  title: string;
  artist: string;
  spotifyUri: string;
  durationMs: number;
};

// -----------------------------------------------------------------------------
// PRIMARY ENTRY — Mood / Category Playlists
// -----------------------------------------------------------------------------

export async function getSpotifyCandidatesFromCategory(
  categoryId: string,
  market = "US",
  maxPlaylists = 3,
  maxTracksPerPlaylist = 25
): Promise<SpotifyCandidateTrack[]> {

  // 1) Fetch playlists for category
  const playlistsRes = await spotifyGET(
    `/browse/categories/${categoryId}/playlists?limit=${maxPlaylists}&market=${market}`
  );

  const playlists = playlistsRes.playlists?.items ?? [];
  const candidates: SpotifyCandidateTrack[] = [];

  // 2) Fetch tracks from each playlist
  for (const p of playlists) {
    if (!p?.id) continue;

    const tracksRes = await spotifyGET(
      `/playlists/${p.id}/tracks?limit=${maxTracksPerPlaylist}&market=${market}`
    );

    const items = tracksRes.items ?? [];

    for (const item of items) {
      const t = item.track;
      if (!t || !t.id || !t.name || !t.artists?.[0]) continue;

      candidates.push({
        id: t.id,
        title: t.name,
        artist: t.artists[0].name,
        spotifyUri: t.uri,
        durationMs: t.duration_ms,
      });
    }
  }

  return candidates;
}

// 🔎 PROOF OF LIFE — TEMP (NO BUILDER, NO PSRA)
export async function __spotifyProofOfLife() {
  const tracks = await getSpotifyCandidatesFromCategory(
    "chill", // categoryId
    "US",    // market
    1,       // one playlist
    5        // five tracks
  );

  console.log("🟢 SPOTIFY PROOF OF LIFE:", tracks.length, tracks);
  return tracks;
}



// -----------------------------------------------------------------------------
// 🔐 File Integrity Declaration
// -----------------------------------------------------------------------------
// • This file is COMPLETE and SELF-CONTAINED
// • No existing logic was modified
// • Safe to version, test, and wire incrementally
//
// Filename:
//   spotifyCandidateSurfaces.ts
//
// Status:
//   Canonical Spotify Candidate Source (Editorial-first)
// -----------------------------------------------------------------------------
