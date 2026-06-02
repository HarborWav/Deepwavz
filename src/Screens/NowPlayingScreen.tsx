
// ==============================
// DEBUG TRACE START
// ==============================
console.log("NP-TRACE: NowPlayingScreen module loaded");

// 🪶Version 2 Dec 11 recovery Test  DeepWavz NowPlaying v4D — HarborShines FeedbackAligned (Nov12_2025)
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — Non-destructive additive refinement
// -----------------------------------------------------------------------------

import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import { queueTracks_SAFE } from "@/utils/spotifyQueueHelper";

// 🟢 Spotify Integration — Step 1 (Safe Import Check Only)


import fullSail from "../assets/emotions/full_sail.png";

// ✅ PKCE bundle is the single source of truth for tokens (Dec 2025 baseline)
import {
  loadSpotifyTokens,
  getSpotifyAccessToken,
} from "@/Integrations/spotifyAuth_PKCE";

type Track = {
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  year?: number;
  duration?: number;
  filePath?: string;
  codec?: string;

  // Optional extra fields for safety in getTrackSource
  path?: string;
  localPath?: string;

  // 🟢 Spotify fields (support both shapes)
  spotifyUri?: string | null; // legacy / optional
  uri?: string | null; // Spotify builder typically provides this

  // 🟢 Optional enrichment fields
  energy?: number;
  valence?: number;
  tempo?: number;
  ev_source?: string;
};
function normalizeWebPath(p?: string): string | null {
  if (!p) return null;
  try {
    if (/^https?:\/\//i.test(p)) return p;
    const withSlash = p.startsWith("/") ? p : `/${p}`;
    const enc = withSlash
      .split("/")
      .map((seg, i) => (i === 0 ? seg : encodeURIComponent(seg)))
      .join("/");
    return enc;
  } catch {
    return p;
  }
}

// ─────────────────────────────────────────────
// BLOCK BREAK 1
// ─────────────────────────────────────────────

async function headOk(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}

// ─────────────────────────────────────────────
// BLOCK BREAK 2
// ─────────────────────────────────────────────

// ---------------------------------------------------------------------------
// 🟢 Steps 21–25 — Token helpers (PKCE-aligned)
// ---------------------------------------------------------------------------
type SpotifyTokenSnapshot = {
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
};

function readSpotifyTokenSnapshot(): SpotifyTokenSnapshot {
  try {
    // ✅ Single source of truth: spotify_token_bundle
    const bundle = loadSpotifyTokens();
    const accessToken = getSpotifyAccessToken(); // returns null if missing/expired
    const refreshToken = bundle?.refreshToken ? String(bundle.refreshToken) : null;
    const expiresAt =
      typeof bundle?.expiresAt === "number" && Number.isFinite(bundle.expiresAt)
        ? bundle.expiresAt
        : null;

    console.log("🟢 Step 21 — Token snapshot", {
      hasAccessToken: !!accessToken,
      hasRefreshToken: !!refreshToken,
      expiresAt,
    });

    return { accessToken, refreshToken, expiresAt };
  } catch {
    return { accessToken: null, refreshToken: null, expiresAt: null };
  }
}

// ─────────────────────────────────────────────
// BLOCK BREAK 3
// ─────────────────────────────────────────────

function scheduleSpotifyTokenRefresh() {
  console.log("🟢 Step 23 — scheduleSpotifyTokenRefresh stub (inert)");
}

// ─────────────────────────────────────────────
// BLOCK BREAK 4
// ─────────────────────────────────────────────

function buildSpotifyAuthUrl(): string {
  console.log("🟢 Step 24 — buildSpotifyAuthUrl stub (inert)");
  return "";
}

// ─────────────────────────────────────────────
// BLOCK BREAK 5
// ─────────────────────────────────────────────

function rememberSpotifyTokens(
  _access: string,
  _refresh: string,
  _expiresAt: number
) {
  console.log("🟢 Step 25 — rememberSpotifyTokens stub (inert)");
}

// ─────────────────────────────────────────────
// BLOCK BREAK 6
// ─────────────────────────────────────────────

// ---------------------------------------------------------------------------
// 🟢 Steps 26–30 — API/device scaffolding (now minimally active for streaming)
// ---------------------------------------------------------------------------
async function spotifySafeGET(url: string, accessToken: string) {
  console.log("🟢 Step 26 — spotifySafeGET:", url);
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────
// DW_HELPER: spotifySafePUT (SAFE — no redirect)
// ─────────────────────────────────────────────

async function spotifySafePUT(
  url: string,
  body: any,
  accessToken: string
): Promise<boolean> {
  try {
    const attempt = async (): Promise<Response> => {
      return await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
    };

    let res = await attempt();

    // 🔴 Handle invalid token WITHOUT breaking session
    if (res.status === 401) {
      console.warn("🔴 Spotify 401 — token invalid or expired");
      return false;
    }

    // 🟡 NEW: retry once on 502 (Spotify transient)
    if (res.status === 502) {
      console.warn("⚠️ Spotify 502 — retrying once...");

      await new Promise((r) => setTimeout(r, 300));
      res = await attempt();
    }

    if (!res.ok) {
      const text = await res.text();
      console.warn("⚠️ Spotify PUT failed:", res.status, text);

            // 🔴 Device no longer recognized by Spotify
      if (res.status === 404 && text.includes("Device not found")) {
        console.warn("🧹 Spotify reported stale deviceId");
      }

      return false;
    }

    return true;

  } catch (err) {
    console.warn("⚠️ spotifySafePUT error:", err);
    return false;
  }
}
// ─────────────────────────────────────────────
// BLOCK BREAK 8
// ─────────────────────────────────────────────

async function detectSpotifyDevices(_accessToken: string) {
  console.log("🟢 Step 28 — detectSpotifyDevices (safe)");
  // Optional later: GET /v1/me/player/devices
  return [];
}

// ─────────────────────────────────────────────
// BLOCK BREAK 9
// ─────────────────────────────────────────────

async function transferPlaybackToDevice(
  accessToken: string,
  deviceId: string
): Promise<boolean> {
  console.log("🟢 Step 29 — transferPlaybackToDevice (safe)", deviceId);

  try {
    const ok = await spotifySafePUT(
      "https://api.spotify.com/v1/me/player",
      {
        device_ids: [deviceId],
        play: false,
      },
      accessToken
    );

    return ok;
  } catch (err) {
    console.warn("⚠️ transferPlaybackToDevice failed:", err);
    return false;
  }
}

// ─────────────────────────────────────────────
// NEXT BLOCK (unchanged)
// ─────────────────────────────────────────────

async function startSpotifyPlayback(
  accessToken: string,
  deviceId: string,
  uri: string,
  opts?: { contextUri?: string; offsetIdx?: number; uris?: string[] } // 🔴 ADD uris
): Promise<boolean> {
  console.log("🟢 Step 30 — startSpotifyPlayback (safe)", {
    device: deviceId,
    track: uri,
    context: opts?.contextUri || null,
    offset: opts?.offsetIdx ?? null,
    hasUris: Array.isArray(opts?.uris) && opts!.uris!.length > 0,
  });

  const url = deviceId
    ? `https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(
        deviceId
      )}`
    : `https://api.spotify.com/v1/me/player/play`;

  try {
    // 🟢 Preferred path: explicit URIs (DeepWavz playlist — FORCE THIS)
    if (opts?.uris && opts.uris.length > 0) {
      console.log("🟢 Using explicit URIs", {
        playlistSize: opts.uris.length,
        startIdx: opts.offsetIdx ?? 0,
      });

      return spotifySafePUT(
        url,
        {
          uris: opts.uris,
          offset:
            typeof opts.offsetIdx === "number"
              ? { position: opts.offsetIdx }
              : { position: 0 },
          position_ms: 0,
        },
        accessToken
      );
    }

    // Preferred path: Spotify context playback
    if (opts?.contextUri) {
      return spotifySafePUT(
        url,
        {
          context_uri: opts.contextUri,
          offset:
            typeof opts.offsetIdx === "number"
              ? { position: opts.offsetIdx }
              : undefined,
          position_ms: 0,
        },
        accessToken
      );
    }

    // Final fallback: single-track playback only if no queue can be built
    return spotifySafePUT(url, { uris: [uri], position_ms: 0 }, accessToken);
  } catch (err) {
    console.warn("⚠️ startSpotifyPlayback failed:", err);
    return false;
  }
}

/// ─────────────────────────────────────────────
// DW_HELPER: launchPlaylistSession_SAFE
// ─────────────────────────────────────────────
// ─────────────────────────────────────────────
async function launchPlaylistSession_SAFE({
  token,
  deviceId,
  playlist,
  startIdx = 0,
}: {
  token: string;
  deviceId: string;
  playlist: any[];
  startIdx?: number;
}) {
  console.log("🚀 LAUNCH SESSION", {
    size: playlist?.length,
    startIdx,
  });

  if (!playlist || playlist.length === 0) {
    console.warn("❌ LAUNCH SESSION: empty playlist");
    return false;
  }

  sessionStorage.setItem("finalPlaylist", JSON.stringify(playlist));

  console.log("🟢 LAUNCH SESSION → calling Step 30");

  // 🔧 FIX: allow undefined deviceId (fallback to active Spotify device)
  const safeDeviceId = deviceId && deviceId.length > 0 ? deviceId : undefined;

  const playlistUris = playlist
    .map((t: any) => t?.spotifyUri || t?.uri)
    .filter(Boolean);

  const ok = await startSpotifyPlayback(token, safeDeviceId, null, {
    offsetIdx: startIdx,
    uris: playlistUris,
  });

  console.log("🟢 LAUNCH SESSION → Step 30 returned:", ok);

  return ok;
}
// ─────────────────────────────────────────────
// NEXT BLOCK (unchanged)
// ─────────────────────────────────────────────
// ─────────────────────────────────────────────
// BLOCK BREAK 12
// ─────────────────────────────────────────────
/// ---------------------------------------------------------------------------
// 🟢 Step 30b — queue remaining Spotify tracks so Spotify owns advancement
// ---------------------------------------------------------------------------
async function queueSpotifyTrack(
  accessToken: string,
  uri: string
): Promise<boolean> {
  console.log(
    "🟡 Step 30b — queueSpotifyTrack disabled (Spotify queue started via /play):",
    { accessTokenPresent: !!accessToken, uri }
  );

  return true;
}

// ✅ NP-PAUSE — streaming pause via Web API (DIRECT — DEBUG MODE)
async function pauseSpotifyPlayback(
  accessToken: string,
  deviceId: string | null
): Promise<boolean> {
  const urlBase = "https://api.spotify.com/v1/me/player/pause";
  const url = deviceId
    ? `${urlBase}?device_id=${encodeURIComponent(deviceId)}`
    : urlBase;

  console.log("🛑 NP-PAUSE: attempting pause", {
    url,
    hasToken: !!accessToken,
    deviceId,
  });

  try {
    const res = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    console.log("🛑 NP-PAUSE: response", {
      status: res.status,
      ok: res.ok,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.warn("🛑 NP-PAUSE FAILED:", text);
    }

    return res.ok;
  } catch (err) {
    console.warn("🛑 NP-PAUSE ERROR:", err);
    return false;
  }
}

// ─────────────────────────────────────────────
// BLOCK BREAK 13
// ─────────────────────────────────────────────

// ---------------------------------------------------------------------------
// 🟢 Steps 31–35 — Event/wrapper scaffolding
// ---------------------------------------------------------------------------
function beforeSpotifyTrackChange(_track: Track | null) {
  console.log("🟢 Step 31 — beforeSpotifyTrackChange (safe)", _track);
}

// ─────────────────────────────────────────────
// BLOCK BREAK 14
// ─────────────────────────────────────────────

function afterSpotifyTrackChange(_track: Track | null) {
  console.log("🟢 Step 32 — afterSpotifyTrackChange (safe)", _track);
}

// ─────────────────────────────────────────────
// BLOCK BREAK 15
// ─────────────────────────────────────────────

function handleSpotifyPlayerError(err: any) {
  console.log("🟢 Step 33 — handleSpotifyPlayerError (safe)", err);
}


/* ─────────────────────────────────────────────
BLOCK BREAK 17
───────────────────────────────────────────── */
function dispatchSpotifyEvent(_eventName: string, _payload: any) {
  console.log("🟢 Step 35 — dispatchSpotifyEvent (safe)", {
    event: _eventName,
    payload: _payload,
  });
}
// ─────────────────────────────────────────────
// BLOCK BREAK 18
// ─────────────────────────────────────────────

// ---------------------------------------------------------------------------
// COMPONENT
// ---------------------------------------------------------------------------
export default function NowPlaying_LidoDeck_v4D_HarborShines_FeedbackAligned() {
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playlistRef = useRef<Track[]>([]);

  // Spotify refs
  const spotifyPlayerRef = useRef<any>(null);
  const spotifyDeviceIdRef = useRef<string | null>(null);
  const spotifySyncLockRef = useRef(0);
  const transferDoneRef = useRef(false);

  // 🔴 keep latest handler (prevents stale closure from SDK)
  const handleSpotifyPlayerStateRef = useRef<any>(null);

  useEffect(() => {
    handleSpotifyPlayerStateRef.current = handleSpotifyPlayerState;
  });
  // 🔴 FIX: wrap transferPlaybackToDevice so it has access to transferDoneRef
  const transferPlaybackToDevice_SAFE = async (deviceId: string) => {
    try {
      if (!deviceId) return;

      // guard
      if (transferDoneRef.current) return;

      const token = getSpotifyAccessToken();
      if (!token) return;

      await fetch("https://api.spotify.com/v1/me/player", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          device_ids: [deviceId],
          play: false,
        }),
      });

      transferDoneRef.current = true;
      console.log("🟢 transferPlaybackToDevice SAFE complete");

    } catch (err) {
      console.warn("⚠️ transferPlaybackToDevice SAFE failed:", err);
    }
  };

  const spotifySafePlayer = {
    _status: "inactive",
    _reason: "SDK not initialized",
    pause: () => null,
    resume: () => null,
    togglePlay: () => null,
  };

  // 🟢 Step 36 — future Spotify error state ref
  const spotifyErrorRef = useRef<any>(null);

  // 🟢 Step 37/38/39 — capability flags (computed safely)
  const [supportsSpotify, setSupportsSpotify] = useState(false);
  const [spotifyFallbackActive, setSpotifyFallbackActive] = useState(false);
  const [canUseUnifiedSpotifyPipeline, setCanUseUnifiedSpotifyPipeline] =
    useState(false);

  // ✅ NP-AUTOPLAY — Safari/Chrome often block autoplay when started from useEffect.
  // We detect it and show a clear "Tap Play" message so track 1 doesn't require Next/Back rituals.
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  // ✅ NP-AUTOADVANCE state tracking (avoid stale closures + avoid advancing on manual pause)
  const playingRef = useRef(false);
  const manualPauseRef = useRef(false);
  const autoAdvanceLockRef = useRef<number>(0);

  // 🟢 Step 40 — playback router
 function determinePlaybackEngine(mode: "local" | "streaming") {
   console.log("🟢 Step 40 — determinePlaybackEngine (safe)", mode);
   return mode === "streaming" ? "spotify" : "local";
 }

// ─────────────────────────────────────────────
// BLOCK BREAK 19
// ─────────────────────────────────────────────

const [idx, setIdx] = useState(0);
const [loading, setLoading] = useState(true);
const [playing, setPlaying] = useState(false);
const [unplayable, setUnplayable] = useState(0);
const [lastError, setLastError] = useState<string | null>(null);
const [progress, setProgress] = useState(0);
const [playbackMode, setPlaybackMode] = useState<"local" | "streaming">(
  "local"
);

const skipLock = useRef(false);
const errorCount = useRef(0);
const lastPositionRef = useRef(0);

/* ✅ ADDED — Spotify progress anchor */
const spotifyProgressRef = useRef({
  position: 0,
  duration: 0,
  ts: 0
});

useEffect(() => {
  playingRef.current = playing;
}, [playing]);

function getSpotifyUri(t: Track | null): string | null {
  if (!t) return null;
  return (t.spotifyUri || t.uri || null) as string | null;
}

/* ─────────────────────────────────────────────
BLOCK BREAK 16
───────────────────────────────────────────── */

function handleSpotifyPlayerState(state: any) {
  console.log("DW_STATE_EVENT", {
    paused: state?.paused,
    position: state?.position,
    duration: state?.duration,
    trackId: state?.track_window?.current_track?.id,
    title: state?.track_window?.current_track?.name,
  });

  try {
    if (!state) return;

    // 🔴 SYNC LOCK — ignore stale Spotify state during handoff
    if (Date.now() < spotifySyncLockRef.current) {
      return;
    }
// mirror Spotify play state
if (typeof state.paused === "boolean") {
  setPlaying(!state.paused);

  // 🔴 CLEAR STATUS when playback is active
  if (state.paused === false) {
    setLastError(null);
  }
}

    const position = typeof state.position === "number" ? state.position : 0;
    const duration = typeof state.duration === "number" ? state.duration : 0;

    if (duration > 0) {
      spotifyProgressRef.current = {
        position,
        duration,
        ts: Date.now(),
      };
    }

    if (duration > 0) {
      const pct = Math.min(100, (position / duration) * 100);
      setProgress(pct);
    }

    // ─────────────────────────────────────────────
    // Spotify → UI track sync (KEEP)
    // ─────────────────────────────────────────────
    if (playbackMode === "streaming") {
      const currentTrackId =
        state?.track_window?.current_track?.id || null;

      const now = Date.now();
      const recentlyManual =
        now - autoAdvanceLockRef.current < 3000;

      if (recentlyManual) {
        return;
      }

      if (position > 10000 && idx === 0) {
        return;
      }

      if (currentTrackId && playlist.length > 0) {
        const foundIdx = playlist.findIndex((t) => {
          const uri = getSpotifyUri(t);
          if (!uri) return false;
          const id = uri.split(":").pop();
          return id === currentTrackId;
        });

        if (foundIdx >= 0 && foundIdx !== idx) {
          console.log("DW_STATE_SYNC", {
            from: idx,
            to: foundIdx,
            trackId: currentTrackId,
          });

          const nowSync = Date.now();
          if (nowSync - spotifySyncLockRef.current > 1200) {
            spotifySyncLockRef.current = nowSync;
            setIdx(foundIdx);
          }
        }
      }
    }

    // ─────────────────────────────────────────────
    // AUTO-ADVANCE (RESTORED — WORKING)
    // ─────────────────────────────────────────────
    const now = Date.now();

    const recentlyAdvanced =
      now - autoAdvanceLockRef.current < 3000;

    const droppedHard =
      !state.paused &&
      lastPositionRef.current > 5000 &&
      position <= 1000 &&
      position < lastPositionRef.current - 5000;

    console.log("DW_AUTOADVANCE_CHECK", {
      idx,
      position,
      lastPosition: lastPositionRef.current,
      duration,
      recentlyAdvanced,
      droppedHard,
      trackId: state?.track_window?.current_track?.id,
    });

    if (
      droppedHard &&
      !recentlyAdvanced &&
      now - autoAdvanceLockRef.current > 2500
    ) {
      console.log("DW_AUTOADVANCE_FIRE");
      autoAdvanceLockRef.current = now;
      skipToNext("Track ended (Spotify)");
    }

    lastPositionRef.current = position;

  } catch (err) {
    console.warn("DW_STATE_ERROR", err);
  }
}


// ─────────────────────────────────────────────
// BLOCK BREAK 20
// ─────────────────────────────────────────────
 // 🆕 NP-3 — determine correct audio source (local file vs Spotify URI)
 function getTrackSource(t: Track | null): string | null {
   if (!t) return null;

    if (playbackMode === "streaming") {
      const u = getSpotifyUri(t);
      if (u) {
        console.log("NP-3: using Spotify URI:", u);
        return u;
      }
      console.warn("NP-3: streaming mode but track missing spotify uri:", t.title);
      return null;
    }

// ─────────────────────────────────────────────
// BLOCK BREAK 21
// ─────────────────────────────────────────────

    const fp = t.filePath || t.path || t.localPath || null;

    if (!fp) {
      console.warn("NP-3: track missing local file path:", t.title);
      return null;
    }

// ─────────────────────────────────────────────
// BLOCK BREAK 22
// ─────────────────────────────────────────────

    console.log("NP-3: using local file path:", fp);
    return fp;
  }

// ─────────────────────────────────────────────
// BLOCK BREAK 23
// ─────────────────────────────────────────────

// ---------------------------------------------------------------------------
// mount token scanner
// ---------------------------------------------------------------------------

const [playlist, setPlaylist] = useState<Track[]>([]);

useEffect(() => {
  try {
    const raw = sessionStorage.getItem("finalPlaylist") || "[]";
    setPlaylist(JSON.parse(raw) || []);
  } catch {
    setPlaylist([]);
  }
}, []); // run once only — prevents playlist reset during playback

// ---------------------------------------------------------------------------
// load playlist + determine playbackMode (supports sourceMode)
// ---------------------------------------------------------------------------
useEffect(() => {


// ─────────────────────────────────────────────
// BLOCK BREAK 24
// ─────────────────────────────────────────────

  try {
    const jraw = sessionStorage.getItem("currentJourney") || "{}";
    sessionStorage.setItem("currentJourney", jraw);

    const journey = JSON.parse(jraw || "{}");

    // ✅ IMPORTANT FIX:
    // Journey uses sourceMode: "spotify" (not only mode: "streaming")
    const isStreaming =
      journey.mode === "streaming" ||
      journey.sourceMode === "spotify" ||
      journey.journeyMode === "spotify";

    const mode = isStreaming ? ("streaming" as const) : ("local" as const);

    setPlaybackMode(mode);
    console.log("🎧 NowPlaying: playbackMode =", mode);

    // ✅ PKCE-aligned capability snapshot
    const tokenOk = !!getSpotifyAccessToken();
    setSupportsSpotify(tokenOk);
    setSpotifyFallbackActive(tokenOk);
    setCanUseUnifiedSpotifyPipeline(tokenOk);
  } catch (err) {
    console.warn(
      "NP-1: failed to parse currentJourney, defaulting to local",
      err
    );
    setPlaybackMode("local");
  }
// ─────────────────────────────────────────────
// BLOCK BREAK 25
// ─────────────────────────────────────────────

    setLoading(false);
  }, []);

  // ---------------------------------------------------------------------------
  // 🔒 MOUNT SYNC — align idx with Spotify BEFORE any playback logic
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (playbackMode !== "streaming") return;
    if (!playlist || playlist.length === 0) return;

    let cancelled = false;

    const syncIdxFromSpotify = async () => {
      try {
        const player = spotifyPlayerRef.current;
        if (!player?.getCurrentState) return;

        const state = await player.getCurrentState();
        if (!state || cancelled) return;

        const currentTrackId =
          state?.track_window?.current_track?.id || null;

        if (!currentTrackId) return;

        const foundIdx = playlist.findIndex((t) => {
          const uri = getSpotifyUri(t);
          if (!uri) return false;
          const id = uri.split(":").pop();
          return id === currentTrackId;
        });

        if (foundIdx >= 0 && foundIdx !== idx) {
          console.log("NP-MOUNT-SYNC: fixing idx", {
            from: idx,
            to: foundIdx,
          });

          setIdx(foundIdx);
        }
      } catch (e) {
        console.warn("NP-MOUNT-SYNC failed", e);
      }
    };

    // slight delay allows SDK/device to settle
    const t = setTimeout(syncIdxFromSpotify, 300);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [playbackMode, playlist.length]);

  // ---------------------------------------------------------------------------
  // skip logic 
  // ---------------------------------------------------------------------------
  const skipToNext = (reason?: string) => {
    console.log("NP-SKIP-TRACE: skipToNext called", {
      reason,
      idx,
      len: playlist.length,
      playbackMode,
      currentTitle: playlist[idx]?.title,
      stack: new Error().stack,
    });

    console.log("NP-CLICK: Next pressed", { reason, idx, len: playlist.length });

    if (skipLock.current) return;
    skipLock.current = true;
    setTimeout(() => (skipLock.current = false), 800);

    // 🔒 Guard: autoplay fired but playlist not loaded
    if (!playlist || playlist.length === 0) {
      console.warn("NP-SKIP: playlist empty — ignoring skip");
      return;
    }

// ─────────────────────────────────────────────
// BLOCK BREAK 26
// ─────────────────────────────────────────────

    const livePlaylist = playlist && playlist.length > 0 ? playlist : (playlistRef.current || []);

    const prevTrack = livePlaylist[idx] || null;
    beforeSpotifyTrackChange(prevTrack);

    if (reason) console.warn("⏭️ Skip reason:", reason);

    setUnplayable((c) => c + 1);

    // 🔴 FIX: use livePlaylist instead of stale playlist
    if (!livePlaylist || livePlaylist.length === 0) {
      console.warn("NP-SKIP: playlist empty — ignoring skip");
      return;
    }

    let nextIdx = idx >= livePlaylist.length - 1 ? 0 : idx + 1;

    // ✅ KEEP UI update (PL1 behavior)
    setIdx(nextIdx);

    // 🔴 NEW: mark manual navigation (prevents false auto-advance)
    autoAdvanceLockRef.current = Date.now();

    // 🔴 ADD: tell Spotify to advance (THIS is the fix)
    try {
      const token = getSpotifyAccessToken();
      if (token) {
        fetch("https://api.spotify.com/v1/me/player/next", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (e) {
      console.warn("NP-NEXT failed", e);
    }

    // reset progress + blocked flag on manual navigation
    setProgress(0);
    setAutoplayBlocked(false);
    manualPauseRef.current = false;

    const nextTrack = livePlaylist[nextIdx] || null;
    afterSpotifyTrackChange(nextTrack);
  };

  const skipToPrev = () => {
    const livePlaylist = playlist && playlist.length > 0 ? playlist : (playlistRef.current || []);

    console.log("NP-CLICK: Prev pressed", { idx, len: livePlaylist.length });

    if (!livePlaylist || livePlaylist.length === 0) {
      console.warn("NP-SKIP: playlist empty — ignoring prev");
      return;
    }

// ─────────────────────────────────────────────
// BLOCK BREAK 27
// ─────────────────────────────────────────────
    const prevTrack = playlist[idx] || null;
    beforeSpotifyTrackChange(prevTrack);

    // 🔴 REMOVE UI-driven index change (causing desync)
    // let nextIdx = idx === 0 ? playlist.length - 1 : idx - 1;
    // setIdx(nextIdx);

    // 🔴 ADD: tell Spotify to go to previous track
    try {
      const token = getSpotifyAccessToken();
      if (token) {
        fetch("https://api.spotify.com/v1/me/player/previous", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (e) {
      console.warn("NP-PREV failed", e);
    }

    // reset progress + blocked flag on manual navigation
    setProgress(0);
    setAutoplayBlocked(false);
    manualPauseRef.current = false;

    // 🔴 REMOVE manual UI override (listener will handle)
    // const nextTrack = playlist[nextIdx] || null;
    // afterSpotifyTrackChange(nextTrack);
  };

  // ---------------------------------------------------------------------------
  // playback (local + Spotify streaming)
  // ---------------------------------------------------------------------------
const tryPlayCurrent = async () => {
  const curTrack = playlist[idx] || null;

// -------------------------------------------------------------
// 🎛️ FILE 3C INSERT — NowPlaying EV Debug
// -------------------------------------------------------------
console.log(
  "🎵 NOW PLAYING | EV",
  `title=${curTrack?.title}`,
  `energy=${curTrack?.energy}`,
  `valence=${curTrack?.valence}`,
  `tempo=${curTrack?.tempo}`,
  `source=${curTrack?.ev_source}`
);
// -------------------------------------------------------------
// END FILE 3C INSERT — DO NOT EDIT BELOW THIS LINE
// -------------------------------------------------------------

  // STREAMING PATH
  if (playbackMode === "streaming") {
    const token = getSpotifyAccessToken();
    const uri = getSpotifyUri(curTrack);

    console.log("🟢 Step 8 — Spotify eligible?", !!uri, uri);

    if (!token) {
      setLastError("Missing Spotify access token.");
      console.warn("NP-STREAM: missing spotify access token");
      return;
    }

    if (!uri) {
      setLastError("Track missing Spotify URI.");
      console.warn("NP-STREAM: missing spotify uri on track");
      return;
    }

    const deviceId = spotifyDeviceIdRef.current;

    if (!deviceId) {
      console.warn("NP-STREAM: no spotify device yet (SDK not ready).");
      setLastError("Spotify engaging....");
      setAutoplayBlocked(true);
      return;
    }

    const engine = determinePlaybackEngine("streaming");
    console.log("🟢 Step 40 — Selected engine:", engine);

    try {
      beforeSpotifyTrackChange(curTrack);

     //await transferPlaybackToDevice(token, deviceId);

      // Resolve playlist context
      let resolvedContextUri: string | null = null;

      try {
        const jraw = sessionStorage.getItem("currentJourney") || "{}";
        const journey = JSON.parse(jraw || "{}");

        resolvedContextUri =
          journey.spotifyPlaylistUri ||
          journey.spotifyContextUri ||
          journey.contextUri ||
          journey.playlistUri ||
          sessionStorage.getItem("spotifyPlaylistUri") ||
          sessionStorage.getItem("spotifyContextUri") ||
          sessionStorage.getItem("spotify_context_uri") ||
          null;
      } catch {}

      console.log("DEBUG spotifyContextUri =", resolvedContextUri);

      const ok = await startSpotifyPlayback(token, deviceId, uri, {
        contextUri: resolvedContextUri || undefined,
        offsetIdx: idx,
        // NEW: provide playlist URIs so Spotify stays inside DeepWavz playlist
        uris: playlist
          .map((t) => getSpotifyUri(t))
          .filter(Boolean),
      });

      if (!ok) {
        setLastError("Spotify playback failed (API). Tap Play to retry.");
        console.warn("NP-STREAM: playback returned false");
        setAutoplayBlocked(true);
        return;
      }

      // queue removed — DeepWavz playlist now sent in playback request

      manualPauseRef.current = false;
      setPlaying(true);
      setAutoplayBlocked(false);
      setLastError(null);
      afterSpotifyTrackChange(curTrack);
      return;

    } catch (err) {
      handleSpotifyPlayerError(err);
      spotifyErrorRef.current = err;
      setLastError("Spotify playback error. Tap Play to retry.");
      setAutoplayBlocked(true);
      return;
    }
  }

// LOCAL PATH (unchanged behavior)
const src = getTrackSource(curTrack);
console.log("NP-5: resolved track source =", src);

const a = audioRef.current;
setLastError(null);
if (!a) return;

if (idx >= playlist.length) {
  setPlaying(false);
  return;
}

if (!curTrack) return;

const canUseSpotifyPlayback =
  !!getSpotifyUri(curTrack) &&
  !!spotifyPlayerRef.current &&
  !!spotifyDeviceIdRef.current;

console.log("🟢 Step 13 — canUseSpotifyPlayback:", canUseSpotifyPlayback);

const engine = determinePlaybackEngine("local");
console.log("🟢 Step 40 — Selected engine:", engine);

const rawPath = curTrack.filePath || "";
let norm = normalizeWebPath(rawPath);

if (norm?.includes("/audio_m4a/")) {
  norm = norm.replace("/audio_m4a/", "/audio/");
}

if (!norm) {
  skipToNext("Missing filePath");
  return;
}

console.log("NP-7: Local playback path normalized →", norm);
console.log("NP-7: Attempting HTML5 audio playback for:", curTrack?.title);

if (!(await headOk(norm))) {
  skipToNext("File unreachable");
  return;
}

a.src = norm;
a.load();

console.log(
  "NP-8: Playback pipeline → localHTML5 (streaming enabled separately)"
);

a.addEventListener(
  "canplay",
  async () => {
    console.log("NP-9: HTML5 audio canplay → starting local playback engine");

    try {
      await a.play();
      setPlaying(true);
      setAutoplayBlocked(false);
      setLastError(null);
    } catch (err: any) {
      handleSpotifyPlayerError(err);
      spotifyErrorRef.current = err;

      const msg = String(err?.name || err?.message || "");
      const likelyBlocked =
        msg.includes("NotAllowed") ||
        msg.includes("NotAllowedError") ||
        msg.includes("AbortError");

      if (likelyBlocked) {
        console.warn("NP-AUTOPLAY: blocked by browser policy; waiting for tap");
        setAutoplayBlocked(true);
        setPlaying(false);
        setLastError("Autoplay blocked — tap Play to start Track 1.");
        return;
      }

      setLastError("Playback failed. Tap Play to retry.");
      setAutoplayBlocked(true);
      setPlaying(false);
    }
  },
  { once: true }
);

a.ontimeupdate = () => {
  if (!a.duration) return;
  setProgress((a.currentTime / a.duration) * 100);
};

};  // ← closes tryPlayCurrent correctly

useEffect(() => {
  if (!loading && playlist.length > 0) {

    // Guard: prevent restart when Spotify auto-advanced and UI synced idx
    if (spotifySyncLockRef?.current) {
      const elapsed = Date.now() - spotifySyncLockRef.current;

      if (elapsed < 3000) {
        console.log(
          "NP-GUARD: Spotify auto-advance detected — skipping restart",
          { elapsed }
        );
        return;
      }
    }

    tryPlayCurrent();
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [idx, playlist, loading, playbackMode]);

// 🔴 ADD: smooth Spotify progress between state updates
const progressRAFRef = useRef<number | null>(null);

useEffect(() => {
  // 🔒 Prevent duplicate RAF loops
  if (progressRAFRef.current !== null) {
    cancelAnimationFrame(progressRAFRef.current);
    progressRAFRef.current = null;
  }

  const tick = () => {
    const p = spotifyProgressRef.current;

    if (p && p.duration > 0 && playingRef.current) {
      const elapsed = Date.now() - p.ts;
      const current = p.position + elapsed;

      const pct = Math.min(100, (current / p.duration) * 100);
      setProgress(pct);
    }

    progressRAFRef.current = requestAnimationFrame(tick);
  };

  progressRAFRef.current = requestAnimationFrame(tick);

  return () => {
    if (progressRAFRef.current !== null) {
      cancelAnimationFrame(progressRAFRef.current);
      progressRAFRef.current = null;
    }
  };
}, []);

// ---------------------------------------------------------------------------
// Spotify Web Playback SDK bootstrap (minimal)
// ---------------------------------------------------------------------------
useEffect(() => {
  console.log("🎧 Spotify scaffold mounted");
}, []);

useEffect(() => {
  try {
    if (
      document.querySelector(
        'script[src="https://sdk.scdn.co/spotify-player.js"]'
      )
    ) {
      console.log("🎧 Spotify SDK script already present — skipping injection");
      return;
    }

    const script = document.createElement("script");
    script.src = "https://sdk.scdn.co/spotify-player.js";
    script.async = true;
    document.body.appendChild(script);
    console.log("🎧 Spotify SDK script tag appended");
  } catch (err) {
    console.warn("⚠️ Failed to append Spotify SDK script:", err);
  }
}, []);

useEffect(() => {

  const initPlayer = () => {
    console.log("🎧 INIT PLAYER");

    try {
      const token = getSpotifyAccessToken();
      if (!token) {
        console.warn("🎧 Missing token at init");
        return;
      }

      const Spotify = (window as any).Spotify;
      if (!Spotify || !Spotify.Player) {
        console.warn("🎧 Spotify SDK not ready at init");
        return;
      }

      if (spotifyPlayerRef.current) {
        console.log("🎧 Spotify player already initialized — skipping");
        return;
      }

      const player = new Spotify.Player({
        name: "DeepWavz Web Player",
        getOAuthToken: (cb: (t: string) => void) => {
          const fresh = getSpotifyAccessToken();
          cb(fresh || "");
        },
        volume: 0.8,
      });

      spotifyPlayerRef.current = player;

      player.addListener("ready", async ({ device_id }: any) => {
        console.log("🎧 Spotify Player ready with Device ID", device_id);
        spotifyDeviceIdRef.current = device_id;

        (window as any).__dwSpotifyReady = true;

        setLastError(null);

        // 🔧 FIX: immediately claim playback to DW device
        try {
          const token = getSpotifyAccessToken();
          if (token && device_id) {
            await fetch("https://api.spotify.com/v1/me/player", {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                device_ids: [device_id],
                play: false,
              }),
            });

            console.log("🟢 Device claimed by DeepWavz player");
          }
        } catch (err) {
          console.warn("⚠️ Device claim failed:", err);
        }
      });

      player.addListener("not_ready", ({ device_id }: any) => {
        console.warn("🎧 Spotify Player not ready", device_id);
      });

      player.addListener("player_state_changed", (state: any) => {
        console.log("🎧 SPOTIFY STATE EVENT", state);

        if (handleSpotifyPlayerStateRef?.current) {
          handleSpotifyPlayerStateRef.current(state);
        } else {
          handleSpotifyPlayerState(state);
        }
      });

      player.connect().then(() => {
        try {
          (player as any)?.activateElement?.();
          console.log("🎧 Player activated");
        } catch (e) {
          console.warn("⚠️ activateElement failed", e);
        }
      });

    } catch (err) {
      handleSpotifyPlayerError(err);
    }
  };

  if ((window as any).Spotify) {
    console.log("🎧 SDK already present → init now");
    initPlayer();
  }

  (window as any).onSpotifyWebPlaybackSDKReady = () => {
    console.log("🎧 Spotify SDK ready (callback)");
    initPlayer();
  };

}, []);

// ---------------------------------------------------------------------------
// NEXT HEADER 28
// ---------------------------------------------------------------------------
useEffect(() => {
  const player = spotifyPlayerRef.current;

  if (!player) {
    console.warn("🎧 Spotify player not ready yet — skipping listener attach");
    return;
  }

  // NOTE:
  // Listener registration and state handling happen exclusively
  // inside the Spotify SDK bootstrap block above.
  // This effect remains only as a mount-time guard.
}, []);
// ─────────────────────────────────────────────
// ─────────────────────────────────────────────
 // BLOCK BREAK 29
 // ─────────────────────────────────────────────

function spotifyAutoAdvanceGuard(state: any) {
  try {

    if (playbackMode === "streaming" && state) {

      const currentTrackId =
        state?.track_window?.current_track?.id || null;

      if (currentTrackId && playlist.length > 0) {

        const found = playlist.findIndex((t) => {
          const uri = getSpotifyUri(t);
          if (!uri) return false;
          const id = uri.split(":").pop();
          return id === currentTrackId;
        });

        if (found >= 0 && found !== idx) {

          console.log("NP-SYNC: Spotify committed playback → syncing idx", {
            from: idx,
            to: found,
            trackId: currentTrackId,
          });

          const now = Date.now();
          if (now - spotifySyncLockRef.current > 1200) {
            spotifySyncLockRef.current = now;
            setIdx(found);
          }
        }
      }

      // ─────────────────────────────────────────────
      // BLOCK BREAK 30
      // ─────────────────────────────────────────────
      const isPlaying = state.paused === false;
      playingRef.current = isPlaying;

      return;
    }

    /* ─────────────────────────────────────────────
    BLOCK BREAK 31
    ───────────────────────────────────────────── */

    lastPositionRef.current = state?.position ?? 0;

    /* ─────────────────────────────────────────────
    BLOCK BREAK 32
    ───────────────────────────────────────────── */

    lastPositionRef.current = state?.position ?? 0;

  } catch (e) {
    console.warn("NP-AUTOADVANCE: guard error", e);
  }
}

useEffect(() => {

  const player = spotifyPlayerRef.current;
  if (!player) {
    console.warn("🎧 Spotify player not ready yet — skipping listener attach");
    return;
  }

  player.addListener("initialization_error", (e: any) => {
    handleSpotifyPlayerError(e);
    setLastError("Spotify player init error.");
  });

  player.addListener("authentication_error", (e: any) => {
    handleSpotifyPlayerError(e);
    setLastError("Spotify auth error.");
  });

  player.addListener("account_error", (e: any) => {
    handleSpotifyPlayerError(e);
    setLastError("Spotify account error (Premium required).");
  });

  try {
    player.connect();
  } catch (err) {
    handleSpotifyPlayerError(err);
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [playbackMode]);

// ---------------------------------------------------------------------------
// play/pause 33
// ---------------------------------------------------------------------------
const togglePlay = async () => {
  console.log("DW_TOGGLE_PLAY: pressed", {
    playbackMode,
    idx,
    title: playlist[idx]?.title,
    playing,
    lastPosition: lastPositionRef.current,
    autoplayBlocked,
  });

  // If streaming → prefer Web API play/pause
  if (playbackMode === "streaming") {
    const token = getSpotifyAccessToken();

    console.log("DW_TOGGLE_PLAY: token check", {
      hasToken: !!token,
    });

    if (!token) {
      console.warn("DW_TOGGLE_PLAY: missing token");
      setLastError("Missing Spotify access token.");
      setAutoplayBlocked(true);
      return;
    }

// ─────────────────────────────────────────────
// BLOCK BREAK 34
// ─────────────────────────────────────────────
    let deviceId = spotifyDeviceIdRef.current;

    console.log("DW_TOGGLE_PLAY: initial deviceId", {
      deviceId,
    });

    // Pause
    if (playing) {
      console.log("DW_TOGGLE_PLAY: attempting pause", {
        deviceId,
      });

      manualPauseRef.current = true;

      const ok = await pauseSpotifyPlayback(token, deviceId);

      console.log("DW_TOGGLE_PLAY: pause result", { ok });

      if (!ok) {
        console.warn("DW_TOGGLE_PLAY: pause failed");
        setLastError("Spotify pause failed (API).");
        return;
      }
      setPlaying(false);
      setLastError(null);
      return;
    }

// ─────────────────────────────────────────────
// BLOCK BREAK 35
// ─────────────────────────────────────────────

    // If not playing → reconnect device if needed, then either safe-resume or restart current DW playlist
    manualPauseRef.current = false;

    console.log("DW_TOGGLE_PLAY: attempting play/resume", {
      deviceId,
      idx,
      title: playlist[idx]?.title,
      lastPosition: lastPositionRef.current,
    });

    if (!deviceId) {
      try {
        console.log("DW_TOGGLE_PLAY: reconnecting device");
        await spotifyPlayerRef.current?.connect();
      } catch (err) {
        console.warn("DW_TOGGLE_PLAY: reconnect failed", err);
      }

      await new Promise((resolve) => setTimeout(resolve, 600));
      deviceId = spotifyDeviceIdRef.current;
    }

    console.log("DW_TOGGLE_PLAY: device after reconnect", {
      deviceId,
    });

    // Fallback to active Spotify device if SDK device is not ready
    if (!deviceId) {
      console.warn("DW_TOGGLE_PLAY: no SDK deviceId — using active Spotify device fallback");

      const curTrack = playlist[idx];
      const uri = getSpotifyUri(curTrack);

      if (!uri) {
        console.warn("DW_TOGGLE_PLAY: missing URI");
        setLastError("Track missing Spotify URI.");
        return;
      }

      const ok = await startSpotifyPlayback(token, null as any, uri, {
        offsetIdx: idx,
        uris: playlist
          .map((t) => getSpotifyUri(t))
          .filter(Boolean),
      });

      console.log("DW_TOGGLE_PLAY: fallback active-device restart result", { ok });

      if (!ok) {
        console.warn("DW_TOGGLE_PLAY: fallback active-device restart failed");
        setLastError("Spotify playback failed (API).");
        setAutoplayBlocked(true);
        return;
      }

   setPlaying(true);

// 🔴 TEMP SYNC LOCK — keep UI in playing state during handoff
spotifySyncLockRef.current = Date.now() + 2000;

setAutoplayBlocked(false);
setLastError(null);
return;
}

// ─────────────────────────────────────────────
// BLOCK BREAK 36

      // Safe resume ONLY if Spotify is already on a track from the current DW playlist.
      // This prevents PL2 Resume from accidentally resuming stale PL1 context.
      if (!playing && lastPositionRef.current > 0) {
        let spotifyTrackBelongsToCurrentPlaylist = false;

        try {
          const state = await spotifyPlayerRef.current?.getCurrentState?.();
          const currentTrackId =
            state?.track_window?.current_track?.id || null;

          spotifyTrackBelongsToCurrentPlaylist =
            !!currentTrackId &&
            playlist.some((t) => {
              const u = getSpotifyUri(t);
              if (!u) return false;
              return u.split(":").pop() === currentTrackId;
            });

          console.log("DW_TOGGLE_PLAY: resume safety check", {
            currentTrackId,
            belongsToCurrentPlaylist: spotifyTrackBelongsToCurrentPlaylist,
          });
        } catch (err) {
          console.warn("DW_TOGGLE_PLAY: resume safety check failed", err);
        }

        if (spotifyTrackBelongsToCurrentPlaylist) {
          console.log("DW_TOGGLE_PLAY: safe resume via Web API", {
            deviceId,
            lastPosition: lastPositionRef.current,
          });

          const ok = await spotifySafePUT(
            `https://api.spotify.com/v1/me/player/play?device_id=${deviceId}`,
            {},
            token
          );

          console.log("DW_TOGGLE_PLAY: resume result", { ok });

          if (!ok) {
            console.warn("DW_TOGGLE_PLAY: resume failed");
            setLastError("Spotify resume failed.");
            return;
          }

          setPlaying(true);
          setLastError(null);
          return;
        }

        console.warn("DW_TOGGLE_PLAY: stale Spotify context detected — restarting DW playlist");
      }

      // fallback: full restart using current DeepWavz playlist URI array
      console.log("DW_TOGGLE_PLAY: fallback restart path", {
        autoplayBlocked,
        idx,
        title: playlist[idx]?.title,
      });

      if (autoplayBlocked) {
        setAutoplayBlocked(false);
      }

      const curTrack = playlist[idx];
      const uri = getSpotifyUri(curTrack);

      console.log("DW_TOGGLE_PLAY: restart details", {
        uri,
        idx,
      });

      if (!uri) {
        console.warn("DW_TOGGLE_PLAY: missing URI");
        setLastError("Track missing Spotify URI.");
        return;
      }

      const ok = await startSpotifyPlayback(token, deviceId, uri, {
        offsetIdx: idx,
        uris: playlist
          .map((t) => getSpotifyUri(t))
          .filter(Boolean),
      });

      console.log("DW_TOGGLE_PLAY: restart result", { ok });

      if (!ok) {
        console.warn("DW_TOGGLE_PLAY: restart failed");
        setLastError("Spotify playback failed (API).");
        setAutoplayBlocked(true);
        return;
      }

      setPlaying(true);
      setAutoplayBlocked(false);
      setLastError(null);
      return;

// ─────────────────────────────────────────────
// BLOCK BREAK 37
// ─────────────────────────────────────────────
}

// ─────────────────────────────────────────────
// BLOCK BREAK 38
// ─────────────────────────────────────────────
    // Local
    const a = audioRef.current;
    if (!a) return;

    if (supportsSpotify && spotifyFallbackActive) {
      console.log("🟢 Step 38 — Spotify fallback logic (safe)");
    }

// ─────────────────────────────────────────────
// BLOCK BREAK 39
// ─────────────────────────────────────────────
    if (a.paused) {
      try {
        await a.play();
        setPlaying(true);
        setAutoplayBlocked(false);
        setLastError(null);
      } catch (err: any) {
        handleSpotifyPlayerError(err);
        const msg = String(err?.name || err?.message || "");
        const likelyBlocked =
          msg.includes("NotAllowed") ||
          msg.includes("NotAllowedError") ||
          msg.includes("AbortError");

        if (likelyBlocked) {
          setAutoplayBlocked(true);
          setPlaying(false);
          setLastError("Autoplay blocked — tap Play again.");
          return;
        }

// ─────────────────────────────────────────────
// BLOCK BREAK 40
// ─────────────────────────────────────────────

        setAutoplayBlocked(true);
        setPlaying(false);
        setLastError("Playback failed. Tap Play to retry.");
      }
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  // ---------------------------------------------------------------------------
  // UI
  // ---------------------------------------------------------------------------
  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-white bg-slate-950">
        Loading playlist…
      </div>
    );
  }

// ─────────────────────────────────────────────
// BLOCK BREAK 41
// ─────────────────────────────────────────────

const cur = playlist[idx] || null;
const curSpotify = getSpotifyUri(cur);

// ─────────────────────────────────────────────
// DW_HELPER: waitForSpotifyDeviceReady
// ─────────────────────────────────────────────

async function waitForSpotifyDeviceReady(timeoutMs = 3000): Promise<boolean> {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    if ((window as any).__dwSpotifyReady && spotifyDeviceIdRef.current) {
      return true;
    }

    await new Promise((resolve) => setTimeout(resolve, 150));
  }

  return false;
}

// 🔇 Removed noisy render log for Spotify URI

// ─────────────────────────────────────────────
// DW_BLOCK: START_NEW_JOURNEY_HANDLER
// ─────────────────────────────────────────────

async function startNewJourney_SAFE() {
  console.log("🚀 Start New Journey (DIRECT CONTEXT)");

  console.log("DW_START_NEW_JOURNEY: begin", {
    playlistLength: playlist?.length,
    hasSessionPlaylist: !!sessionStorage.getItem("finalPlaylist"),
  });

  try {
    const token = getSpotifyAccessToken();

    if (!token) {
      console.log("DW_START_NEW_JOURNEY: missing token");
      setLastError("Missing Spotify access token.");
      return;
    }

    const sourcePlaylist =
      Array.isArray(playlist) && playlist.length > 0
        ? playlist
        : JSON.parse(sessionStorage.getItem("finalPlaylist") || "[]") || [];

    console.log("DW_START_NEW_JOURNEY: sourcePlaylist", {
      length: sourcePlaylist.length,
      firstTrack: sourcePlaylist[0]?.title,
    });

    if (!sourcePlaylist.length) {
      setLastError("No playlist available to start.");
      return;
    }

    let deviceId = spotifyDeviceIdRef.current;

    console.log("DW_START_NEW_JOURNEY: initial deviceId", deviceId);

    // 🔧 FIX: wait for device instead of aborting
    if (!deviceId) {
      try {
        console.log("DW_START_NEW_JOURNEY: attempting reconnect");
        await spotifyPlayerRef.current?.connect();
      } catch (err) {
        console.warn("DW_START_NEW_JOURNEY: reconnect failed", err);
      }

      // wait loop instead of single timeout
      const start = Date.now();
      while (!deviceId && Date.now() - start < 1500) {
        await new Promise((r) => setTimeout(r, 150));
        deviceId = spotifyDeviceIdRef.current;
      }
    }

    console.log("DW_START_NEW_JOURNEY: device resolved", {
      deviceId,
    });

    // 🔧 FIX: do NOT block user — fallback to active device
    if (!deviceId) {
      console.warn("DW_START_NEW_JOURNEY: using active Spotify device fallback");
    }

    // 🔴 KEEP: device transfer (non-breaking)
    try {
      console.log("DW_START_NEW_JOURNEY: transferring device", {
        deviceId,
      });

      await fetch("https://api.spotify.com/v1/me/player", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          device_ids: deviceId ? [deviceId] : undefined,
          play: false,
        }),
      });
    } catch (e) {
      console.warn("DW_START_NEW_JOURNEY: device transfer failed", e);
    }

    // 🔴 KEY: reset index + playback memory
    setIdx(0);
    lastPositionRef.current = 0;

    const firstTrack = sourcePlaylist[0];
    const uri = getSpotifyUri(firstTrack);

    console.log("DW_START_NEW_JOURNEY: about to start playback", {
      firstTrack: firstTrack?.title,
      uri,
      totalTracks: sourcePlaylist.length,
    });

    if (!uri) {
      console.warn("DW_START_NEW_JOURNEY: missing URI");
      setLastError("Track missing Spotify URI.");
      return;
    }

    const ok = await startSpotifyPlayback(token, deviceId, uri, {
      offsetIdx: 0,
      uris: sourcePlaylist
        .map((t) => getSpotifyUri(t))
        .filter(Boolean),
    });

    console.log("DW_START_NEW_JOURNEY: playback result", {
      ok,
    });

    if (!ok) {
      console.warn("DW_START_NEW_JOURNEY: playback failed");
      setLastError("Spotify playback failed (API).");
      return;
    }

    setPlaying(true);
    setAutoplayBlocked(false);
    setLastError(null);

    console.log("✅ New journey started (one-click)");

  } catch (err) {
    console.warn("❌ Start New Journey failed:", err);
    setLastError("Failed to start new journey.");
  }
}
// ─────────────────────────────────────────────
// BLOCK BREAK 42
// ─────────────────────────────────────────────
return (
  <div
    className="w-screen min-h-[100dvh] text-white flex flex-col"
    style={{
      backgroundImage: "url('/assets/lido-deck.png')",
      backgroundSize: "cover",
      backgroundPosition: "center",
    }}
  >
    <div className="w-full flex justify-center mt-3">
      <div className="w-[90%] text-center rounded-full py-2.5 bg-gradient-to-r from-cyan-300/30 via-indigo-500/30 to-purple-700/30 backdrop-blur-sm border border-white/10">
        🛥️ Lido Deck —{" "}
        <span className="text-white/70">Open Air Listening Bay</span>
      </div>
    </div>

    <div className="flex-[0.8]" />

    <div className="max-w-4xl mx-auto px-4 pt-0 pb-32 -mt-36">
      <h2 className="text-sm font-semibold text-white/70 mb-2">Now Playing</h2>

      {cur ? (
        <div className="rounded-xl border border-transparent bg-black/10 p-4 mb-4 backdrop-blur-[2px] shadow-[0_0_40px_rgba(0,0,0,0.25)]">
          <div className="text-xs text-white/60 mb-1">
            Track {Math.min(idx + 1, playlist.length)} of {playlist.length}
          </div>

          <div className="text-lg font-semibold">{cur.title}</div>
          <div className="text-sm text-white/90">
            {cur.artist} {cur.album ? <>• {cur.album}</> : null}
          </div>

          {lastError ? (
            <div className="mt-2 text-xs text-amber-200/90">{lastError}</div>
          ) : null}

          {playbackMode === "streaming" ? (
            <div className="mt-2 text-xs text-white/60">
              Streaming via Spotify (device{" "}
              {spotifyDeviceIdRef.current ? "ready" : "warming up"})
            </div>
          ) : (
            <div className="mt-2 text-xs text-white/60">Local playback</div>
          )}
        </div>
      ) : (
        <div className="text-white/80 mb-4">No track selected.</div>
      )}

      <div className="flex flex-wrap justify-center gap-3 mb-6 bg-black/20 backdrop-blur-sm rounded-xl py-2 px-2">
        <button
          onClick={skipToPrev}
          className="px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm rounded-full bg-white/5 hover:bg-white/10 transition"
        >
          ⏮ Prev
        </button>

        <button
          onClick={togglePlay}
          className="px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm rounded-full bg-gradient-to-r from-amber-400/90 to-yellow-300/90 text-black font-semibold shadow-md"
        >
          {playing ? "⏸ Pause" : "▶️ Resume"}
        </button>

        <button
          onClick={() => skipToNext("Manual")}
          className="px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm rounded-full bg-white/5 hover:bg-white/10 transition"
        >
          ⏭️ Next
        </button>

        <button
          onClick={startNewJourney_SAFE}
          className={`px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm rounded-full font-semibold text-black bg-gradient-to-r from-cyan-400/90 to-blue-400/90 shadow-md ${
            (!playing &&
              (lastError?.includes("Start New Journey") || autoplayBlocked))
              ? "animate-pulse scale-105 shadow-[0_0_10px_rgba(34,211,238,0.6)]"
              : ""
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <img src={fullSail} alt="sail" className="w-4 h-4 md:w-5 md:h-5 object-contain" />
            <span>Start New Journey</span>
          </span>
        </button>

        <button
          onClick={() => {
            console.log("NP-CLICK: Back to Playlist pressed");
            navigate("/playlist");
          }}
          className="px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm rounded-full bg-white/5 hover:bg-white/10 transition"
        >
          ⤺ Back to Playlist
        </button>

        <button
          onClick={() => {
            console.log("NP-CLICK: Feedback pressed");
            navigate("/feedback");
          }}
          className="px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm rounded-full bg-gradient-to-r from-amber-500/90 to-amber-400/90 text-black font-semibold shadow-md"
        >
          🌟 Feedback
        </button>
      </div>

      <div className="w-64 h-2 bg-white/20 rounded-full overflow-hidden mx-auto mt-2">
        <div
          className="h-full transition-all duration-200 ease-linear"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%)",
          }}
        />
      </div>

      <audio ref={audioRef} onEnded={() => skipToNext("Track ended")} />
    </div>
  </div>
);
}

// ─────────────────────────────────────────────
// BLOCK BREAK 46
// ─────────────────────────────────────────────
// -----------------------------------------------------------------------------
// 🔏 Huber Protocol Footer Verification (NowPlaying v4D — HarborShines)
// File Integrity:
//  - Full file delivered (footer present).
//  - ✅ FIX: Streaming Play/Pause no longer uses player.togglePlay (avoids SDK “this._streamer.togglePlay” crash).
//      • Play uses Web API /me/player + /me/player/play via tryPlayCurrent()
//      • Pause uses Web API /me/player/pause via pauseSpotifyPlayback()
//  - ✅ FIX: Streaming auto-advance added via player_state_changed end-detection + debounce,
//      guarded to NOT advance on manual pause.
//  - Track X of Y display preserved.
//  - Autoplay-block guidance preserved.
//  - NP-CLICK console logs preserved.
//  - Background + header + nav buttons preserved.
//  - Local HTML5 playback pipeline preserved (normalizeWebPath + headOk + <audio>).
//  - Streaming mode ACTIVE when journey.sourceMode === "spotify" (or mode/journeyMode).
//  - Spotify track URI supports BOTH { uri } and { spotifyUri } shapes.
//  - ✅ Token source aligned to PKCE bundle (spotify_token_bundle) via spotifyAuth_PKCE.
//  - Spotify Web Playback SDK initializes and provides device_id.
// -----------------------------------------------------------------------------
