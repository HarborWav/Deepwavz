// App.tsx — Stable_UI_Routing_Recovery_Oct27_2025
// ✅ Based on Oct22 stable backup (2:30 PM) with updated screen targets
// ✅ Preserves full route chain: Entry → Journey Setup → Playlist → Now Playing → Feedback → Saved Journeys → Library
// ✅ Uses latest verified Playlist: Stable_Playlist_FinalGlow_CenteredGenre_Oct27_2025
// ✅ No structural rewrites — only safe import path updates

import React from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

// 🌊 Core screens
import EntryScreen from "./EntryScreen";
import DeepwavzUI from "./Foundations/DeepwavzUI";

// 🎵 Playlist flow (updated final)
import Stable_Playlist_FinalGlow_CenteredGenre_Oct27_2025 from "./Screens/Stable_Playlist_FinalGlow_CenteredGenre_Oct27_2025";
import NowPlayingScreen from "./NowPlayingScreen";
import PlaylistFeedback from "./Screens/PlaylistFeedback_v2";

// 💾 Library + history
import SavedPlaylistScreen from "./Screens/SavedPlaylistScreen_Stable_RemixReplayBuild_Oct22_2025";
import LastJourneyScreen from "./LastJourneyScreen";
import MusicLibraryScreen from "./Screens/MusicLibraryScreen";

// 🧭 Route stack
function AppRoutes() {
  const navigate = useNavigate();

  return (
    <Routes>
      {/* 🚪 Entry Screen (Intro video) */}
      <Route path="/" element={<EntryScreen />} />

      {/* 🌊 Screen 2: Journey Setup */}
      <Route path="/journey-setup" element={<DeepwavzUI />} />

      {/* 🎵 Screen 3: Playlist Review + Remix (Stable Final Glow Build) */}
      <Route
        path="/playlist"
        element={<Stable_Playlist_FinalGlow_CenteredGenre_Oct27_2025 />}
      />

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

// 🌐 Main export — no Router wrapper (handled in main.tsx)
export default function App() {
  return <AppRoutes />;
}
