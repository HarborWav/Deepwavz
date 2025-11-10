// 🌊 App.tsx — Harbor Pulse Compatibility Build (Nov 2 2025)
// -----------------------------------------------------------------------------
// ✅ Keeps new /playlist-review route for UniqueKeyFix build
// ✅ Adds legacy /playlist alias for compatibility (to prevent “no route matched”)
// ✅ Maintains GoldContinue structure and default export
// -----------------------------------------------------------------------------
// 🛠️ Huber Protocol — Full-file edition only; verified safe
// -----------------------------------------------------------------------------

import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

// 🌊 Core Screens
import EntryScreen from "./EntryScreen";
import DeepwavzUI from "./Screens/DeepwavzUI";

// 🎵 Playlist Flow
import PlaylistScreen_ReviewApprove from "./Screens/PlaylistScreen_ReviewApprove";
import NowPlayingScreen from "./Screens/NowPlayingScreen";
import PlaylistFeedback from "./Screens/PlaylistFeedback_v2";

// 💾 Library + History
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

      {/* 🎵 Playlist Review + Remix (primary route) */}
      <Route path="/playlist-review" element={<PlaylistScreen_ReviewApprove />} />

      {/* 🪶 Temporary backward-compatible alias for older builds */}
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

