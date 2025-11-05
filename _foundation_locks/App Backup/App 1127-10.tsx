// 🌊 App.tsx — Stable Route Stack (Oct30_2025)
// ------------------------------------------------------
// ✅ Aligns all routes with PlaylistScreen_ReviewApprove_v1
// ✅ Ensures proper default export for Vite entry (main.tsx)
// ✅ Maintains all previous routes and DeepWavz flow
// ------------------------------------------------------

import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

// 🌊 Core screens
import EntryScreen from "./EntryScreen";
import DeepwavzUI from "./Screens/DeepwavzUI";

// 🎵 Playlist flow
import PlaylistScreen_ReviewApprove from "./Screens/PlaylistScreen_ReviewApprove";
import NowPlayingScreen from "./Screens/NowPlayingScreen";
import PlaylistFeedback from "./Screens/PlaylistFeedback_v2";

// 💾 Library + history
import SavedPlaylistScreen from "./Screens/SavedPlaylistScreen";
import LastJourneyScreen from "./Screens/LastJourneyScreen";
import MusicLibraryScreen from "./Screens/MusicLibraryScreen";

function AppRoutes() {
  const navigate = useNavigate();

  return (
    <Routes>
      {/* 🚪 Entry Screen */}
      <Route path="/" element={<EntryScreen />} />

      {/* 🌊 Journey Setup */}
      <Route path="/journey-setup" element={<DeepwavzUI />} />

      {/* 🎵 Playlist Review + Remix */}
      {/* 🎵 Playlist Review + Remix */}
<Route path="/playlist" element={<PlaylistScreen_ReviewApprove />} />

{/* 🎧 Now Playing */}
<Route path="/now-playing" element={<NowPlayingScreen />} />


      {/* 🎧 Now Playing */}
      {/* 🎵 Playlist Review + Remix */}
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

      {/* 💾 Saved Journeys */}
      <Route path="/saved-journeys" element={<SavedPlaylistScreen />} />

      {/* 🕰️ Last Journey */}
      <Route path="/last-journey" element={<LastJourneyScreen />} />

      {/* 🎧 Music Library */}
      <Route path="/music-library" element={<MusicLibraryScreen />} />
    </Routes>
  );
}

// ✅ Default export required by main.tsx
export default function App() {
  return <AppRoutes />;
}
