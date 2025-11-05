// src/utils/playlistBuilder_v2.1_GenreSync.ts
// ===============================================
// 🎧 DeepWavz Playlist Builder with Genre Sync
// Integrates mood, activity, and localStorage genres
// Compatible with Stable_NavBuild_Oct21_2025 foundation
// ===============================================

console.log("✅ DeepWavz builder v2.1 loaded (Genre Sync Active)");

import { moodNames, environments, activities } from "../data/contextData";

export interface Track {
  title: string;
  artist: string;
  album?: string;
  mood?: string;
  genre?: string;
  energy?: number;
  valence?: number;
  filePath?: string;
  url?: string;
}

export function buildPlaylist({
  currentMood,
  desiredMood,
  environment,
  activity,
  duration,
  discovery,
  sourceMode = "streaming",
}: {
  currentMood: string;
  desiredMood: string;
  environment: string;
  activity: string;
  duration: number;
  discovery: number;
  sourceMode?: "streaming" | "local";
}): Track[] {
  console.log("🎶 Building playlist (v2.1):", {
    currentMood,
    desiredMood,
    environment,
    activity,
    duration,
    discovery,
    sourceMode,
  });

  // 🧭 Read selected genres from Music Library
  const selectedGenres: string[] = (() => {
    try {
      const raw = localStorage.getItem("dw_library_selectedGenres");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  // 🧠 Mood-based target energy & valence
  const baseEnergy = moodEnergy(desiredMood);
  const baseValence = moodValence(desiredMood);

  let finalTracks: Track[] = [];

  if (sourceMode === "local") {
    // 🎧 Pull from local JSON library
    try {
      const raw = localStorage.getItem("localMusicLibraryCache");
      const data = raw ? JSON.parse(raw) : [];
      const moodKey = desiredMood.toLowerCase();

      const list = data.filter((t: any) => {
        const moodMatch =
          !t.mood || String(t.mood).toLowerCase() === moodKey;
        const genreMatch =
          selectedGenres.length === 0 ||
          selectedGenres.includes(
            (t.genre || "Unknown").trim()
          );
        return moodMatch && genreMatch;
      });

      // Limit by discovery (e.g., 60% match + 40% new)
      const sliceCount = Math.max(5, Math.min(12, Math.round(duration / 5)));
      finalTracks = shuffle(list).slice(0, sliceCount);
    } catch (err) {
      console.error("⚠️ Local library error:", err);
    }
  }

  // 🧪 If local library empty or streaming mode → mock tracks
  if (finalTracks.length === 0) {
    finalTracks = Array.from({ length: 10 }).map((_, i) => ({
      title: `${desiredMood} Wave ${i + 1}`,
      artist: `${activity} Soundlab`,
      mood: desiredMood,
      genre:
        selectedGenres[Math.floor(Math.random() * selectedGenres.length)] ||
        "Ambient",
      energy: baseEnergy + (Math.random() - 0.5) * 0.1,
      valence: baseValence + (Math.random() - 0.5) * 0.1,
      url: `/audio/${desiredMood.toLowerCase()}_${i + 1}.mp3`,
    }));
  }

  return finalTracks;
}

// ---------- Helpers ----------
function shuffle<T>(arr: T[]): T[] {
  return arr.sort(() => Math.random() - 0.5);
}

function moodEnergy(mood: string) {
  const map: Record<string, number> = {
    Happy: 0.8, Calm: 0.3, Relaxed: 0.4, Energized: 0.9,
    Focused: 0.6, Romantic: 0.5, Sad: 0.2, Tired: 0.25,
    Motivated: 0.7, Inspired: 0.75, Neutral: 0.5,
  };
  return map[mood] ?? 0.5;
}

function moodValence(mood: string) {
  const map: Record<string, number> = {
    Happy: 0.9, Calm: 0.8, Relaxed: 0.85, Energized: 0.8,
    Focused: 0.6, Romantic: 0.75, Sad: 0.2, Tired: 0.4,
    Motivated: 0.7, Inspired: 0.8, Neutral: 0.5,
  };
  return map[mood] ?? 0.5;
}
