// PlaylistFeedback_v2.tsx
// 🌊 DeepWavz Feedback Screen — FinalProtocol_Rev8_ColorHarmony_NavFix
// Date: Nov 29 2025
// 🔐 Huber Protocol: LFEO-only — full file returned, no rewrites

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface FeedbackScreenProps {
  onReturnToMain: () => void;
  onRevisitLastJourney: () => void;
  onSavedPlaylists: () => void;
}

export default function PlaylistFeedback_v2({
  onReturnToMain,
  onRevisitLastJourney,
  onSavedPlaylists,
}: FeedbackScreenProps) {
  const [moodMatch, setMoodMatch] = useState(50);
  const [resonated, setResonated] = useState<"yes" | "no" | null>(null);
  const [comment, setComment] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  // Playlist Title
  let playlistTitle = "";
  try {
    const journey = JSON.parse(
      sessionStorage.getItem("currentJourney") || "{}"
    );
    if (journey && typeof journey.playlistTitle === "string") {
      playlistTitle = journey.playlistTitle;
    }
  } catch {
    playlistTitle = "";
  }

  // History writer
  const saveHistoryEntry = (entry: any) => {
    const existing = JSON.parse(localStorage.getItem("dw_history") || "[]");

    const entrySignature = JSON.stringify({
      journey: entry?.journey || {},
      playlist: entry?.playlist || [],
      feedback: {
        moodMatch: entry?.feedback?.moodMatch ?? null,
        resonated: entry?.feedback?.resonated ?? null,
        comment: entry?.feedback?.comment ?? "",
      },
    });

    const alreadyExists = existing.some((item: any) => {
      const itemSignature = JSON.stringify({
        journey: item?.journey || {},
        playlist: item?.playlist || [],
        feedback: {
          moodMatch: item?.feedback?.moodMatch ?? null,
          resonated: item?.feedback?.resonated ?? null,
          comment: item?.feedback?.comment ?? "",
        },
      });

      return itemSignature === entrySignature;
    });

    if (alreadyExists) return;

    existing.push(entry);
    localStorage.setItem("dw_history", JSON.stringify(existing));
  };

const saveFeedback = async () => {

  if (isSaved) return; // 🛑 Guard — prevents duplicate saves

  const feedback = {
    moodMatch,
    resonated,
    comment,
    timestamp: new Date().toISOString(),
  };

  localStorage.setItem("deepwavzFeedback", JSON.stringify(feedback));

  try {
    const playlist = JSON.parse(
      sessionStorage.getItem("finalPlaylist") || "[]"
    );

    const journey = JSON.parse(
      sessionStorage.getItem("currentJourney") || "{}"
    );

    saveHistoryEntry({
      journey,
      playlist,
      feedback,
      timestamp: Date.now(),
    });

    // ------------------------------------------------
    // 🎯 NEW: Track history update (cross-playlist memory)
    // ------------------------------------------------
    try {
      const counterRaw = localStorage.getItem("dw_playlist_counter") || "0";
      let currentIndex = Number(counterRaw);
      if (!Number.isFinite(currentIndex)) currentIndex = 0;

      currentIndex += 1;

      localStorage.setItem("dw_playlist_counter", String(currentIndex));

      const historyRaw = localStorage.getItem("dw_track_history") || "{}";
      const trackHistory = JSON.parse(historyRaw);

      playlist.forEach((t: any) => {
        const key =
          t.id ||
          t.trackId ||
          (t.artist && t.title ? `${t.artist}::${t.title}` : null);

        if (!key) return;

        trackHistory[key] = {
          lastUsedPlaylistIndex: currentIndex,
        };
      });

      localStorage.setItem(
        "dw_track_history",
        JSON.stringify(trackHistory)
      );

      console.log("🎯 Track history updated for playlist index:", currentIndex);
    } catch (err) {
      console.warn("Track history update failed:", err);
    }

    // ------------------------------------------------
    // 🎯 ADD: Artist history update (cross-playlist memory)
    // ------------------------------------------------
    try {
      const raw = localStorage.getItem("dw_artist_history") || "{}";
      const artistHistory = JSON.parse(raw);

      const uniqueArtists = Array.from(
        new Set(playlist.map((t: any) => t.artist).filter(Boolean))
      );

      const now = Date.now();

      uniqueArtists.forEach((artist: string) => {
        const key = artist.toLowerCase();

        if (!artistHistory[key]) {
          artistHistory[key] = { count: 0, lastUsed: 0 };
        }

        artistHistory[key].count += 1;
        artistHistory[key].lastUsed = now;
      });

      localStorage.setItem(
        "dw_artist_history",
        JSON.stringify(artistHistory)
      );

      console.log("🎯 Artist history updated:", uniqueArtists);
    } catch (err) {
      console.warn("Artist history update failed:", err);
    }

    // 🌊 Save playlist to Spotify
    try {
      const { getSpotifyAccessToken, loadSpotifyTokens } = await import(
        "@/Integrations/spotifyAuth_PKCE"
      );

      const token = getSpotifyAccessToken();
      const bundle = loadSpotifyTokens();

      if (token && bundle?.userId && playlist.length > 0) {

        const playlistName =
          journey?.playlistTitle ||
          `DeepWavz Journey – ${journey?.currentMood ?? ""} → ${journey?.desiredMood ?? ""}`;

        const createRes = await fetch(
          `https://api.spotify.com/v1/users/${bundle.userId}/playlists`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: playlistName,
              description: "Generated by DeepWavz",
              public: false,
            }),
          }
        );

        const created = await createRes.json();

        if (created?.id) {

          const uris = playlist
           .map((t: any) => t.spotifyUri || t.spotify_uri || t.uri)
            .filter(Boolean);

          if (uris.length) {
            await fetch(
              `https://api.spotify.com/v1/playlists/${created.id}/tracks`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ uris }),
              }
            );
          }
        }
      }
    } catch (spotifyErr) {
      console.warn("Spotify playlist save skipped:", spotifyErr);
    }

    setIsSaved(true);

  } catch (e) {
    console.error("Error saving history entry:", e);
  }
};
  const handleNavigate = (callback: () => void) => {
    saveFeedback();
    setTimeout(callback, 200);
  };

  return (
    <AnimatePresence>
      <motion.div
        className="flex flex-col items-center justify-center h-screen text-white bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.2 }}
      >
        {/* ⭐ GOLD TITLE */}
        <h1 className="text-3xl font-bold text-center text-amber-400 mb-3">
          Reflect on Your Journey
        </h1>

        <p className="text-gray-300 text-center mb-2 max-w-lg">
          Help DeepWavz fine-tune your future playlists by sharing how this
          journey resonated with you.
        </p>

        {playlistTitle && (
          <div className="text-[14px] font-semibold text-amber-200 mb-6 text-center">
            🎶 {playlistTitle}
          </div>
        )}

        {/* 🎚️ SLIDER — NEW GRADIENT STYLE */}
        <div className="w-full max-w-md mb-8">
          <p className="text-center text-sm text-gray-300 mb-2">
            How close did this playlist bring you to your desired mood?
          </p>

          <div className="relative w-full">
            <input
              type="range"
              min={0}
              max={100}
              value={moodMatch}
              onChange={(e) => setMoodMatch(Number(e.target.value))}
              className="
                w-full h-3 rounded-full appearance-none cursor-pointer
                bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-400
              "
              style={{
                accentColor: "#8b5cf6",
              }}
            />
          </div>

          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Didn’t quite reach it</span>
            <span>Perfect match</span>
          </div>
        </div>

        {/* Resonance Buttons */}
        <div className="mb-8 text-center">
          <p className="text-md mb-3 text-gray-300">How did the music feel overall?</p>

          <div className="flex justify-center gap-4">

            {/* ⭐ DeepWavz Blue */}
            <button
              className={`px-5 py-2.5 rounded-full border flex items-center gap-2 transition-all text-[15px] ${
                resonated === "yes"
                  ? "bg-sky-500 border-sky-300 text-white"
                  : "bg-sky-700/80 border-sky-500 text-white"
              }`}
              onClick={() => setResonated("yes")}
            >
              🎵 It Resonated
            </button>

            {/* ⭐ DeepWavz Bright Gold (Desired Emotion Gold) */}
            <button
              className={`px-5 py-2.5 rounded-full border flex items-center gap-2 transition-all text-[15px] ${
                resonated === "no"
                  ? "bg-amber-400 border-amber-300 text-black"
                  : "bg-amber-500 border-amber-300 text-black"
              }`}
              onClick={() => setResonated("no")}
            >
              🎧 Improve Journey
            </button>

          </div>
        </div>

        {/* Comment */}
        <div className="flex flex-col items-center mb-10 w-full max-w-md">
          <p className="text-purple-300 mb-2 text-sm font-medium">
            Want to help more?
          </p>
          <textarea
            placeholder="Example: Needed a calmer ending..."
            className="w-full h-24 rounded-xl bg-slate-800 text-gray-200 p-4 text-sm border border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        {/* Bottom Buttons */}
        <div className="flex flex-wrap justify-center gap-4">

          {/* Return */}
          <button
            onClick={() => handleNavigate(onReturnToMain)}
            className="px-5 py-2.5 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-200 transition text-[15px]"
          >
            ⤴ Return to Main
          </button>

          {/* Save */}
          <button
            onClick={saveFeedback}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white shadow transition text-[15px]"
          >
            {isSaved ? "✅ Saved!" : "💾 Save Feedback"}
          </button>

          {/* ⭐ View My Journeys — SAME DEEPWAVZ GOLD */}
          <button
            onClick={() => handleNavigate(onSavedPlaylists)}
            className="px-5 py-2.5 rounded-full text-black shadow transition text-[15px]
                       bg-amber-500 hover:bg-amber-400 border border-amber-300"
          >
            📜 View My Journeys
          </button>

          {/* ⭐ Start Journey — DeepWavz BLUE NAV */}
          <button
            onClick={() => handleNavigate(() => window.location.href = "/journey-setup")}
            className="px-5 py-2.5 rounded-full shadow transition text-[15px]
                       bg-sky-600 hover:bg-sky-500 text-white"
          >
            🎧 Start Journey
          </button>

        </div>

        <p className="text-xs text-gray-500 mt-6 max-w-md text-center">
          Your feedback helps DeepWavz learn how to better match your mood and
          music — thank you for being part of the flow.
        </p>
      </motion.div>
    </AnimatePresence>
  );
}

// -----------------------------------------------------------------------------
// END — FinalProtocol_Rev8_ColorHarmony_NavFix
// Huber Protocol: selective color/style edits only, full file returned.
// Navigation + logic unchanged.
// -----------------------------------------------------------------------------