// App.tsx — Deepwavz stable router with test playlist screen
// Updated: Oct 18, 2025

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// 🌙 Core Screens
import EntryScreen from "./EntryScreen";
import MainSetupScreen from "./MainSetupScreen";
import DeepwavzUI from "./DeepwavzUI";
import NowPlayingScreen from "./NowPlayingScreen";
import FeedbackScreen_vFinalProtocol_Rev5_NavStable from "./FeedbackScreen_vFinalProtocol_Rev5_NavStable";
import SavedPlaylistScreen from "./SavedPlaylistScreen";
import LastJourneyScreen from "./LastJourneyScreen";
import ScreenNavigator from "./ScreenNavigator";

// 🧪 Temporary test version of PlaylistScreen
import PlaylistScreen_Test_clean from "./_test_builds/PlaylistScreen_Test_clean";

const App = () => {
  return (
    <Router>
      <Routes>
        {/* 🚪 Entry video splash */}
        <Route path="/" element={<EntryScreen />} />

        {/* 🌊 Journey builder */}
        <Route path="/journey-setup" element={<DeepwavzUI />} />

        {/* 🎵 Playlist builder (test version) */}
        <Route path="/playlist-test" element={<PlaylistScreen_Test_clean />} />

        {/* 🎧 Now Playing */}
        <Route path="/now-playing" element={<NowPlayingScreen />} />

        {/* 💭 Feedback */}
        <Route
          path="/feedback"
          element={<FeedbackScreen_vFinalProtocol_Rev5_NavStable />}
        />

        {/* 💾 Saved & previous journeys */}
        <Route path="/saved-journeys" element={<SavedPlaylistScreen />} />
        <Route path="/last-journey" element={<LastJourneyScreen />} />

        {/* 🧭 Debug Navigator (optional) */}
        <Route path="/navigator" element={<ScreenNavigator />} />

        {/* 🌟 Catch-all fallback → EntryScree*
