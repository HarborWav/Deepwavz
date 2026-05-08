// 🌊 App.tsx — Harbor Pulse Compatibility Build (Dec 8 2025)
// -----------------------------------------------------------------------------
// 🚨 IMPORTANT: Hard callback guard added so NO other component mounts during
// Spotify’s PKCE redirect. This preserves the verifier.
// -----------------------------------------------------------------------------

import SpotifyCallback from "./Integrations/SpotifyCallback";

import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

import { useEffect } from "react";
import { getSpotifyAccessToken } from "./Integrations/spotifyAuth_PKCE";


// 🌊 NEW Artist Preference Wizard
import TopArtistsScreen from "./Screens/TopArtistsScreen";

// 🌊 NEW Profile Screen
import ProfileScreen from "./Screens/ProfileScreen";

// 🌊 Core Screens
import EntryScreen from "./Screens/EntryScreen";
import EntryScreen_Level2 from "./Screens/EntryScreen_Level2";

// ⭐ NEW 8-Emotion Journey Builder
import DeepwavzUI_Emotions8 from "./Screens/DeepwavzUI_Emotions8_FloatingSelectors_Nov20_2025";

// 🎵 Playlist Flow
import PlaylistScreen_ReviewApprove from "./Screens/PlaylistScreen_ReviewApprove";
import NowPlayingScreen from "./Screens/NowPlayingScreen";
import PlaylistFeedback from "./Screens/PlaylistFeedback_v2";

// 💾 Library + History
import SavedPlaylistScreen from "./Screens/SavedPlaylistScreen";
import LastJourneyScreen from "./Screens/LastJourneyScreen";
import MusicLibraryScreen from "./Screens/MusicLibraryScreen";

// -----------------------------------------------------------------------------
// ⭐ HARD CALLBACK GUARD — REQUIRED FOR SPOTIFY PKCE
// -----------------------------------------------------------------------------

export default function App() {

// ⭐ MOUNT CHECK — MUST APPEAR IN CONSOLE IF APP LOADS
  console.log("🌍 DeepWavz App.tsx mounted");


  // 🚫 If URL is /callback → only render SpotifyCallback
  if (window.location.pathname.startsWith("/callback")) {
    console.log("🎧 Rendering ONLY SpotifyCallback (PKCE Guard)");
    return <SpotifyCallback />;
  }

  return <AppRoutes />;
}

/// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// Routes Component
// -----------------------------------------------------------------------------

function AppRoutes() {
  const navigate = useNavigate();

  // 🌊 NEW — Mobile detection (SAFE)
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

  // 🌊 NEW — Playback guard flag (SAFE DEFAULT)
  const isStartingPlaybackRef = React.useRef(false);

  // 🌊 NEW — GLOBAL KILL SWITCH (you can turn this off anytime)
  const MOBILE_PLAYBACK_GUARD_ENABLED = true;

  // 🌊 NEW — expose setter globally (temporary + safe)
  React.useEffect(() => {
    (window as any).__DW_SET_STARTING_PLAYBACK__ = (val: boolean) => {
      isStartingPlaybackRef.current = val;
    };
  }, []);

 // 🌊 EXISTING — Safari restore guard (MODIFIED SAFELY)
React.useEffect(() => {
  const path = window.location.pathname;

  // 🌊 NEW — DO NOT redirect if mobile playback is starting
  if (
    MOBILE_PLAYBACK_GUARD_ENABLED &&
    isMobile &&
    isStartingPlaybackRef.current
  ) {
    console.log("🌊 Guard paused during playback start");
    return;
  }

  // 🟢 NEW — allow active journey screens
  const hasActiveJourney =
    sessionStorage.getItem("currentJourney") ||
    sessionStorage.getItem("finalPlaylist");

  const allowedDuringJourney =
    path.startsWith("/now-playing") ||
    path.startsWith("/playlist-review");

  // Allow normal entry routes always
  const isEntry =
    path === "/" ||
    path === "/entry-journey" ||
    path.startsWith("/callback");

  if (!isEntry) {
    // If we are on a journey screen and have data → allow it
    if (hasActiveJourney && allowedDuringJourney) {
      console.log("🌊 Guard allowing active journey route:", path);
      return;
    }

    // Otherwise redirect
    console.log("🌊 Safari restore detected — redirecting to Entry");
    navigate("/", { replace: true });
  }
}, []);

  const path = window.location.pathname;
const hideTabs = path === "/";

  return (
    <>
      <Routes>
        {/* 🚪 Entry */}
        <Route path="/" element={<EntryScreen />} />
        <Route path="/entry-journey" element={<EntryScreen_Level2 />} />

        {/* 🌊 Journey Setup */}
        <Route path="/journey-setup" element={<DeepwavzUI_Emotions8 />} />

        {/* 🎵 Playlist Review */}
        <Route path="/playlist-review" element={<PlaylistScreen_ReviewApprove />} />
        <Route path="/playlist" element={<PlaylistScreen_ReviewApprove />} />

        {/* 🎧 Now Playing */}
        <Route path="/now-playing" element={<NowPlayingScreen />} />

        {/* 💭 Feedback */}
        <Route
          path="/feedback"
          element={
            <PlaylistFeedback
              onReturnToMain={() => navigate("/")}
              onRevisitLastJourney={() => navigate("/last-journey")}
              onSavedPlaylists={() => navigate("/saved-journeys")}
            />
          }
        />

        {/* 💾 History */}
        <Route path="/saved-journeys" element={<SavedPlaylistScreen />} />
        <Route path="/last-journey" element={<LastJourneyScreen />} />

        {/* 🎧 Library */}
        <Route path="/music-library" element={<MusicLibraryScreen />} />

        {/* 🌟 Artist Wizard */}
        <Route path="/top-artists" element={<TopArtistsScreen />} />

        {/* 🔐 Spotify Callback (also covered by the hard guard above) */}
        <Route path="/callback" element={<SpotifyCallback />} />

        {/* ⚙️ Profile */}
        <Route path="/profile" element={<ProfileScreen />} />
      </Routes>

{/* 🔻 GLOBAL TAB BAR (hidden on entry screens) */}
{!hideTabs && (
  <div
    style={{
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      height: "60px",
      background: "rgba(0,0,0,0.85)",
      zIndex: 9999,
      display: "flex",
      justifyContent: "space-around",
      alignItems: "center",
      color: "#aaa",
      fontSize: "12px",
    }}
  >
    <div onClick={() => navigate("/entry-journey")}>🎤 Speak</div>

    <div onClick={() => navigate("/now-playing")}>🎧 Play</div>
    <div onClick={() => navigate("/playlist-review")}>📄 Review</div>

    {window.location.pathname !== "/music-library" && (
      <div onClick={() => navigate("/journey-setup")}>🧭 Setup</div>
    )}

    <div onClick={() => navigate("/saved-journeys")}>💾 Journeys</div>
    <div onClick={() => navigate("/music-library")}>📚 Library</div>
    <div onClick={() => navigate("/profile")}>⚙️ Profile</div>
  </div>
)}
</>
);
}

// -----------------------------------------------------------------------------
// END ROUTES COMPONENT — DO NOT EDIT BELOW THIS LINE
// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------