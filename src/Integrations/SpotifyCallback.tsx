// src/Integrations/SpotifyCallback.tsx
// -----------------------------------------------------------------------------
// 🌊 DeepWavz — SAFE & STABLE Spotify OAuth Callback (PKCE)
// Dec 5, 2025 — Huber Protocol: Full-file replacement only.
// -----------------------------------------------------------------------------

import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  readSpotifyCallbackParams,
  getStoredCodeVerifier,
  saveSpotifyTokens,
  hydrateSpotifyUserId, // identity hydration for playlist creation
  SPOTIFY_CLIENT_ID,
  SPOTIFY_REDIRECT_URI,
} from "./spotifyAuth_PKCE";

export default function SpotifyCallback() {
  console.log("🛑 CALLBACK REACHED URL:", window.location.href);

  const navigate = useNavigate();

  // ⭐ StrictMode-safe guard (prevents double-run)
  const mountedRef = useRef(false);

  useEffect(() => {
    if (mountedRef.current) {
      console.log("🔁 SpotifyCallback skipped (duplicate run prevented).");
      return;
    }
    mountedRef.current = true;

    async function finalizeLogin() {
      console.log("🎧 Callback: starting token exchange...");

      const params = readSpotifyCallbackParams();
      if (!params) {
        console.warn("❌ Missing code/state in callback URL.");
        alert("Spotify login failed (no code returned).");
        window.location.replace("/"); // hard redirect home
        return;
      }

      const { code, state } = params;
      const verifier = getStoredCodeVerifier();

      console.log("🎧 Callback params:", {
        codePresent: !!code,
        statePresent: !!state,
        verifierPresent: !!verifier,
      });

      if (!verifier) {
        console.warn("❌ Code verifier missing.");
        alert("Spotify login failed — missing verification key.");
        window.location.replace("/");
        return;
      }

      try {
        // -------------------------------------------------------------------
        // ⭐ RESTORED — PURE FRONT-END PKCE TOKEN EXCHANGE
        // -------------------------------------------------------------------
        const body = new URLSearchParams({
          client_id: SPOTIFY_CLIENT_ID,
          grant_type: "authorization_code",
          code,
          redirect_uri: SPOTIFY_REDIRECT_URI,
          code_verifier: verifier,
        });

        const response = await fetch("https://accounts.spotify.com/api/token", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body,
        });

        console.log("🎧 [PKCE CALLBACK] Exchange response (raw):", {
          ok: response.ok,
          status: response.status,
          statusText: response.statusText,
        });

        let debugText;
        try {
          debugText = await response.clone().text();
        } catch (err) {
          debugText = `⚠️ Could not read response text: ${err}`;
        }
        console.log("🎧 [PKCE CALLBACK] Exchange response text:", debugText);

        if (!response.ok) {
          console.error("❌ Spotify token exchange failed.");
          alert("Spotify login failed (Spotify token error).");
          window.location.replace("/");
          return;
        }

        const data = await response.json();
        console.log("🎧 Token exchange success:", data);

        saveSpotifyTokens({
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          expiresAt: Date.now() + data.expires_in * 1000,
        });

        // hydrate Spotify userId before leaving callback
        await hydrateSpotifyUserId(data.access_token);

        console.log("🎉 Spotify tokens saved → redirecting home…");
        window.location.replace("/");
      } catch (err) {
        console.error("❌ Callback error:", err);
        alert("Spotify login failed — network or server unavailable.");
        window.location.replace("/");
      }
    }

    finalizeLogin();
  }, [navigate]);

  return (
    <div className="text-white p-6 text-center">
      Connecting to Spotify…
    </div>
  );
}
