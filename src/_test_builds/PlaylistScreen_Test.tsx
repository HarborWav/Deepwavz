console.log("🧩 Loaded: PlaylistScreen_Test.tsx");
// PlaylistScreen.tsx — Deepwavz "Your Journey" playlist w/ flipping notes + Remix
// Oct 15, 2025
// - Accept/Reject via a single music note that flips 180° when rejected
// - Glows when kept (accepted) for visibility on dark bg
// - Remix button appears if any song is rejected OR total mins < target duration
// - Title "Your Journey", shows Current→Desired and Environment/Activity
// - No "Finish Journey" here; use Start Journey to go to Now Playing
NowPlayingScreen.tsx
import React, { useEffect, useRef, useState } from "react";
import PlaylistScreen from "./PlaylistScreen";
import PlaylistFeedback from "./PlaylistFeedback_v2";

interface NowPlayingScreenProps {
  currentMood: string;
  desiredMood: string;
  environment: string;
  activity: string;
  duration: number;
  discovery: number;
  onEnd: () => void;
  onBack: () => void;
// PlaylistScreen_Test.tsx — isolated test build for Playlist view

import React, { useEffect, useRef, useState } from "react";

type SortMode = "overall" | "emotion";
type ViewMode = "tiles" | "list";

type Journey = {
  id: string;
  dateISO: string; // e.g., "2025-10-13T08:30:00Z"
  startMood: string;
  endMood: string;
  activity: string;
  environment: string;
  score: number; // 1..10
  comment: string;
  // optional: array of album cover URLs (when Spotify integrated)
  covers?: string[];
};

// PlaylistScreen_Test.tsx — isolated test build for Playlist view

import React, { useEffect, useRef, useState } from "react";

type SortMode = "overall" | "emotion";
type ViewMode = "tiles" | "list";

interface NowPlayingScreenProps {
  currentMood: string;
  desiredMood: string;
  environment: string;
  activity: string;
  duration: number;
  discovery: number;
  onEnd: () => void;
  onBack: () => void;
}
