// src/Integrations/spotifyAuth_PKCE.ts
// ------------------------------------------------------------
// 🌊 DeepWavz — PKCE Spotify Auth + Token Helpers (Stable Dec 8 2025)
// ------------------------------------------------------------
// FIXED:
//   • Hard-coded redirect: http://127.0.0.1:5173/ccallback
//   • Correct storage handling
//   • Verifier always written BEFORE redirect
// ------------------------------------------------------------

export const SPOTIFY_CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;

// ⭐ FINAL FIX — the ONLY redirect Spotify accepts for your machine
export const SPOTIFY_REDIRECT_URI =
  window.location.origin === "http://127.0.0.1:5173"
    ? "http://127.0.0.1:5173/callback"
    : `${window.location.origin}/callback`;

// ⭐ REQUIRED SCOPES — includes audio-features access via library/top/recent scopes
export const SPOTIFY_SCOPES = [
  "user-read-email",
  "user-read-private",

  // 🔍 Required for top tracks / library / recent
  "user-top-read",
  "user-library-read",
  "user-read-recently-played",

  // 🎧 Playback & player control
  "user-read-playback-state",
  "user-modify-playback-state",

  // 🎵 Streaming API (Web Playback SDK)
  "streaming",

  // 📚 Playlist access (safe)
  "playlist-read-private",
  "playlist-modify-private",

  // ⚠️ REMOVE FOR NOW:
  // "playlist-modify-public",
  // "user-library-modify",
].join(" ");

const SPOTIFY_AUTH_URL = "https://accounts.spotify.com/authorize";

const TOKEN_KEY = "spotify_token_bundle";
const VERIFIER_KEY = "spotify_code_verifier";
const STATE_KEY = "spotify_login_state";

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------

function generateRandomString(length = 64): string {
  const charset =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";
  let result = "";
  const randomValues = crypto.getRandomValues(new Uint8Array(length));
  for (let i = 0; i < randomValues.length; i++) {
    result += charset[randomValues[i] % charset.length];
  }
  return result;
}

async function generateCodeChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const base64 = btoa(String.fromCharCode(...new Uint8Array(digest)));
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// ------------------------------------------------------------
// 🔵 PKCE LOGIN ENTRY POINT
// ------------------------------------------------------------
export async function startSpotifyLogin(state = "deepwavz_login") {
  const codeVerifier = generateRandomString();
  const codeChallenge = await generateCodeChallenge(codeVerifier);

  // ⭐ CHANGE: sessionStorage → localStorage
  localStorage.setItem(VERIFIER_KEY, codeVerifier);
  localStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: SPOTIFY_CLIENT_ID,
    response_type: "code",
    redirect_uri: SPOTIFY_REDIRECT_URI,
    code_challenge_method: "S256",
    code_challenge: codeChallenge,
    scope: SPOTIFY_SCOPES,
    state,
  });

  window.location.href = `${SPOTIFY_AUTH_URL}?${params.toString()}`;
}

// ------------------------------------------------------------
// 🔵 CALLBACK HELPERS
// ------------------------------------------------------------
export function readSpotifyCallbackParams() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state) return null;
  return { code, state };
}

// ⭐ CHANGE: sessionStorage → localStorage
export function getStoredCodeVerifier(): string | null {
  return localStorage.getItem(VERIFIER_KEY);
}

// ⭐ CHANGE: sessionStorage → localStorage
export function clearVerifierState() {
  localStorage.removeItem(VERIFIER_KEY);
  localStorage.removeItem(STATE_KEY);
}

// ------------------------------------------------------------
// 🔵 TOKEN STORAGE
// ------------------------------------------------------------
export type SpotifyTokenBundle = {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;

  // ✅ REQUIRED for playlist creation
  userId?: string;
};

export function saveSpotifyTokens(bundle: SpotifyTokenBundle) {
  localStorage.setItem(TOKEN_KEY, JSON.stringify(bundle));
  clearVerifierState();
}

export function loadSpotifyTokens(): SpotifyTokenBundle | null {
  const raw = localStorage.getItem(TOKEN_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ------------------------------------------------------------
// 🆕 HYDRATE SPOTIFY USER ID (REQUIRED)
// ------------------------------------------------------------
export async function hydrateSpotifyUserId(
  accessToken: string
): Promise<void> {
  try {
    const res = await fetch("https://api.spotify.com/v1/me", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const json = await res.json();
    if (!json?.id) return;

    const existing = loadSpotifyTokens();
    if (!existing) return;

    saveSpotifyTokens({
      ...existing,
      userId: json.id,
    });
  } catch (err) {
    console.warn("Failed to hydrate Spotify userId", err);
  }
}

// ------------------------------------------------------------
// 🔄 TOKEN REFRESH (CRITICAL FIX)
// ------------------------------------------------------------
export async function refreshSpotifyToken(): Promise<string | null> {
  const bundle = loadSpotifyTokens();
  if (!bundle?.refreshToken) return null;

  try {
    const params = new URLSearchParams();
    params.append("grant_type", "refresh_token");
    params.append("refresh_token", bundle.refreshToken);
    params.append("client_id", SPOTIFY_CLIENT_ID);

    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    });

    const json = await res.json();
    if (!json.access_token) {
      console.error("❌ Failed to refresh Spotify token:", json);
      return null;
    }

    // Calculate new expiry
    const expiresAt = Date.now() + (json.expires_in ?? 3600) * 1000;

    // Save new bundle
    saveSpotifyTokens({
      accessToken: json.access_token,
      refreshToken: json.refresh_token ?? bundle.refreshToken,
      expiresAt,
      userId: bundle.userId,
    });

    console.log("🔄 Spotify token refreshed");
    return json.access_token;
  } catch (err) {
    console.error("❌ Refresh request failed:", err);
    return null;
  }
}


// ------------------------------------------------------------
// 🔵 ACCESS HELPERS
// ------------------------------------------------------------
export function getSpotifyAccessToken(): string | null {
  const bundle = loadSpotifyTokens();
  if (!bundle || !bundle.accessToken) return null;

  // 🔧 CHANGE: attempt background refresh BEFORE expiry
  if (bundle.expiresAt && Date.now() > bundle.expiresAt - 60_000) {
    // fire and forget — do NOT await (prevents playback timing changes)
    refreshSpotifyToken().catch(() => {});
  }

  // 🔧 CHANGE: still return current token (avoid null → playback disruption)
  return bundle.accessToken;
}

export function hasValidSpotifyAccessToken(): boolean {
  return !!getSpotifyAccessToken();
}

// ------------------------------------------------------------
// 🌊 End of File — spotifyAuth_PKCE.ts
// ------------------------------------------------------------
