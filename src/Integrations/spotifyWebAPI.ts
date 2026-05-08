// 🌊 DeepWavz — Spotify Web API Wrapper
// -------------------------------------

import { loadSpotifyTokens } from "./spotifyAuth_PKCE";

const BASE = "https://api.spotify.com/v1";

// ---------------------------------------------------------------------------
// Core helpers
// ---------------------------------------------------------------------------

export async function spotifyGET(path: string) {
  const bundle = loadSpotifyTokens();
  if (!bundle?.accessToken) throw new Error("Missing access token");

  const res = await fetch(`${BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${bundle.accessToken}`,
    },
  });

  if (res.status === 401) {
    console.warn("Token expired — refresh needed (we’ll add next)");
  }

  return res.json();
}

export async function spotifyPOST(path: string, body: any) {
  const bundle = loadSpotifyTokens();
  if (!bundle?.accessToken) throw new Error("Missing access token");

  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${bundle.accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  return res.json();
}

// ---------------------------------------------------------------------------
// 🟢 Spotify Playlist Helpers (required for context playback)
// ---------------------------------------------------------------------------

export async function createSpotifyPlaylist(opts: {
  name: string;
  description?: string;
  public?: boolean;
}): Promise<string> {
  const bundle = loadSpotifyTokens();
  if (!bundle?.accessToken || !bundle?.userId) {
    throw new Error("Missing Spotify user context");
  }

  const res = await fetch(
    `${BASE}/users/${bundle.userId}/playlists`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${bundle.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: opts.name,
        description: opts.description ?? "",
        public: opts.public ?? false,
      }),
    }
  );

  const json = await res.json();
  if (!json?.id) {
    throw new Error("Failed to create Spotify playlist");
  }

  return json.id;
}

export async function addTracksToSpotifyPlaylist(
  playlistId: string,
  trackUris: string[]
): Promise<void> {
  if (!playlistId || trackUris.length === 0) return;

  const bundle = loadSpotifyTokens();
  if (!bundle?.accessToken) {
    throw new Error("Missing Spotify access token");
  }

  await fetch(
    `${BASE}/playlists/${playlistId}/tracks`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${bundle.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        uris: trackUris,
      }),
    }
  );
}

// ---------------------------------------------------------------------------
// ✅ Compatibility alias — required by existing builders
// ---------------------------------------------------------------------------

export { spotifyGET as spotifyGet };
