// ===============================================
// 🌊 DeepWavz Playlist Builder – Protocol Stable v1
// ===============================================
// Purpose: Generate emotionally intelligent playlists
// that move the listener from Current ➜ Desired mood,
// factoring in environment, activity, and duration.
// Safe to use with existing DeepWavz foundation build
// ===============================================

console.log("✅ DeepWavz builder loaded from src/utils (Track export active)");

import { moodNames, environments, activities } from "../data/contextData";

// ---------- Types ----------
export interface Track {
  title: string;
  artist: string;
  moodFit: number;
  energy: number;
  valence: number;
  url: string;
}

// ---------- Main Builder ----------
export function buildPlaylist({
  currentMood,
  desiredMood,
  environment,
  activity,
  duration,
  discovery,
}: {
  currentMood: string;
  desiredMood: string;
  environment: string;
  activity: string;
  duration: number;
  discovery: number;
}): Track[] {
  console.log("🎧 Building playlist for journey:", {
    currentMood,
    desiredMood,
    environment,
    activity,
    duration,
    discovery,
  });

  // 🧠 Determine energy and valence based on mood
  const baseEnergy = moodEnergy(desiredMood);
  const baseValence = moodValence(desiredMood);

  // 🎵 Generate 10 mock tracks
  const songs: Track[] = Array.from({ length: 10 }).map((_, i) => ({
    title: `${desiredMood} Wave ${i + 1}`,
    artist: `${activity} Soundlab`,
    moodFit: Math.random() * 0.4 + 0.6,
    energy: baseEnergy + (Math.random() - 0.5) * 0.1,
    valence: baseValence + (Math.random() - 0.5) * 0.1,
    url: `/audio/${desiredMood ? desiredMood.toLowerCase() : "neutral"}_${
      i + 1
    }.mp3`,
  }));

  return songs;
}

// ---------- Helper Functions ----------
function moodEnergy(mood: string) {
  const map: Record<string, number> = {
    Happy: 0.8,
    Calm: 0.3,
    Relaxed: 0.4,
    Energized: 0.9,
    Focused: 0.6,
    Romantic: 0.5,
    Sad: 0.2,
    Tired: 0.25,
    Motivated: 0.7,
    Inspired: 0.75,
    Neutral: 0.5,
  };
  return map[mood] ?? 0.5;
}

function moodValence(mood: string) {
  const map: Record<string, number> = {
    Happy: 0.9,
    Calm: 0.8,
    Relaxed: 0.85,
    Energized: 0.8,
    Focused: 0.6,
    Romantic: 0.75,
    Sad: 0.2,
    Tired: 0.4,
    Motivated: 0.7,
    Inspired: 0.8,
    Neutral: 0.5,
  };
  return map[mood] ?? 0.5;
}
export type { Track };

