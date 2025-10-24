// App.tsx — Stable Navigation Protocol Build
// ✅ Verified Routes: Entry → Journey Setup → Playlist → Now Playing → Feedback → Saved Journeys
// 🌀 Last Journey retained for future “Replay” feature (disabled button currently)
// 🎶 Music Library route registered for future use
// Updated Oct 21, 2025 (Restored from Stable_NavBuild_Oct21_2025 foundation)

import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// 🌊 Core screens
import EntryScreen from "./EntryScreen";
import DeepwavzUI from "./Stable_NavBuild_Oct21_2025/DeepwavzUI";  // ✅ Correct stable path

// 🎵 Playlist flow
import PlaylistScreen_Test_clean from "./_test_builds/PlaylistScreen_Test_clean"; // ✅ Adapter for Screen 3
import NowPlayingScreen from "./NowPlayingScreen";
import PlaylistFeedback from "./PlaylistFeedback_v2";

// 💾 Library + history
import SavedPlaylistScreen from "./SavedPlaylistScreen";
import LastJourneyScreen from "./LastJourneyScreen";
import MusicLibraryScreen from "./MusicLibraryScreen_v5_ScoredTracks";

// 🌐 App component
export default function App() {
  return (
    <Router>
      <Routes>
        {/* 🚪 Entry video splash */}
        <Route path="/" element={<EntryScreen />} />

        {/* 🌊 Journey Builder (Deepwavz setup screen) */}
        <Route path="/journey-setup" element={<DeepwavzUI />} />

        {/* 🎵 Playlist Review + Remix (blue/amber notes) */}
        <Route path="/playlist" element={<PlaylistScreen_Test_clean />} />

        {/* 🎧 Now Playing */}
        <Route path="/now-playing" element={<NowPlayingScreen />} />

        {/* 💭 Feedback (post-play) */}
        <Route path="/feedback" element={<PlaylistFeedback />} />

        {/* 💾 Saved & previous journeys */}
        <Route path="/saved-journeys" element={<SavedPlaylistScreen />} />
        <Route path="/last-journey" element={<LastJourneyScreen />} />

        {/* 🎶 Music Library (for future expansion) */}
        <Route path="/music-library" element={<MusicLibraryScreen />} />

        {/* 🧭 Fallback → EntryScreen */}
        <Route path="*" element={<EntryScreen />} />
      </Routes>
    </Router>
  );
}
