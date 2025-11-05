// TestPlaylistFlow.tsx
import React, { useState } from "react";
import PlaylistFeedback from "./PlaylistFeedback";
import SavedPlaylist from "./SavedPlaylist_v2";

export default function TestPlaylistFlow() {
  const [screen, setScreen] = useState<"feedback" | "history">("feedback");

  if (screen === "history") {
    return (
      <SavedPlaylist
        onBack={() => setScreen("feedback")}
        onHome={() => alert("Return to DeepWavz (wire later)")}
        onPlaySelected={(ids) => console.log("Play these journey IDs:", ids)}
      />
    );
  }

  return (
    <PlaylistFeedback
      onBack={() => alert("Back to Playlist (wire later)")}
      onHistory={() => setScreen("history")}
      onSave={(fb) => console.log("Saved feedback:", fb)}
    />
  );
}
