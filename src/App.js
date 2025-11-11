import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(EntryScreen, {}) }), _jsx(Route, { path: "/journey-setup", element: _jsx(DeepwavzUI, {}) }), _jsx(Route, { path: "/playlist-review", element: _jsx(PlaylistScreen_ReviewApprove, {}) }), _jsx(Route, { path: "/playlist", element: _jsx(PlaylistScreen_ReviewApprove, {}) }), _jsx(Route, { path: "/now-playing", element: _jsx(NowPlayingScreen, {}) }), _jsx(Route, { path: "/feedback", element: _jsx(PlaylistFeedback, { onReturnToMain: () => navigate("/"), onRevisitLastJourney: () => navigate("/last-journey"), onSavedPlaylists: () => navigate("/saved-journeys") }) }), _jsx(Route, { path: "/saved-journeys", element: _jsx(SavedPlaylistScreen, {}) }), _jsx(Route, { path: "/last-journey", element: _jsx(LastJourneyScreen, {}) }), _jsx(Route, { path: "/music-library", element: _jsx(MusicLibraryScreen, {}) })] }));
}
// ✅ Default export required by main.tsx
export default function App() {
    return _jsx(AppRoutes, {});
}
