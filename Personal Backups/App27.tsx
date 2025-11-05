// App.tsx — Stable_UI_Routing_Recovery_Oct22_2025
// ✅ Restores full route chain: Entry → Journey Setup → Playlist → Now Playing → Feedback → Saved Journeys
// ✅ Uses LIVE PlaylistScreen_ReviewApprove_v1 (not adapter)
// ✅ Preserves Feedback routing and Music Library integration
// ✅ Ensures proper <Routes> closure and intro video launch

import React from "react";
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";

// 🌊 Core screens
import EntryScreen from "./EntryScreen";
import DeepwavzUI from "./Foundations/DeepwavzUI";

// 🎵 Playlist flow
import PlaylistScreen_ReviewApprove_v1 from "./Screens/PlaylistScreen_ReviewApprove_v1";
import NowPlayingScreen from "./NowPlayingScreen";
import PlaylistScreen_ReviewApprove_v3_UIRestore_Oct27_2025 from "./Screens/PlaylistScreen_ReviewApprove_v3_UIRestore_Oct27_2025";

// 💾 Library + history
import SavedPlaylistScreen from "./Screens/SavedPlaylistScreen_Stable_RemixReplayBuild_Oct22_2025";
import LastJourneyScreen from "./LastJourneyScreen";
import MusicLibraryScreen from "./Screens/MusicLibraryScreen";


function AppRoutes() {
  const navigate = useNavigate();

  return (
    <Routes>
      {/* 🚪 Entry Screen (Intro video) */}
      <Route path="/" element={<EntryScreen />} />

      {/* 🌊 Screen 2: Journey Setup */}
      <Route path="/journey-setup" element={<DeepwavzUI />} />

      {/* 🎵 Screen 3: Playlist Review + Remix (LIVE version) */}
      <Route path="/playlist" element={<PlaylistScreen_ReviewApprove_v1 />} />

      {/* 🎧 Screen 4: Now Playing */}
      <Route path="/now-playing" element={<NowPlayingScreen />} />

      {/* 💭 Screen 5: Feedback */}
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

      {/* 💾 Saved & Historical Journeys */}
      <Route path="/saved-journeys" element={<SavedPlaylistScreen />} />
      <Route path="/last-journey" element={<LastJourneyScreen />} />

      {/* 🎶 Music Library */}
      <Route path="/music-library" element={<MusicLibraryScreen />} />

      {/* 🧭 Fallback */}
      <Route path="*" element={<EntryScreen />} />
    </Routes>
  );
}

export default function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}
