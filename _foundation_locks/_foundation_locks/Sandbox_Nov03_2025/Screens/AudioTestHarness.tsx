// 🎧 AudioTestHarness.tsx — Minimal music playback diagnostic
// Purpose: Isolate audio codec + filePath issues (Oct 31 2025)

import React, { useEffect, useState, useRef } from "react";

interface Track {
  title: string;
  artist?: string;
  filePath?: string;
}

export default function AudioTestHarness() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [current, setCurrent] = useState<Track | null>(null);
  const [status, setStatus] = useState<string>("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetch("/localMusicLibrary.json")
      .then((res) => res.json())
      .then((data) => {
        // only show first 20 tracks to keep simple
        setTracks(data.slice(0, 20));
        console.log("🎵 Loaded tracks:", data.length);
      })
      .catch((err) => console.error("❌ Error loading JSON:", err));
  }, []);

  const playTrack = async (track: Track) => {
    const a = audioRef.current;
    if (!a) return;
    const path = track.filePath;
    if (!path) {
      setStatus("⚠️ No filePath");
      return;
    }

    const url = path.startsWith("/") ? path : `/${path}`;
    console.log("▶️ Attempting:", url);
    setStatus(`Loading ${track.title}...`);
    a.src = url;
    a.load();

    a.oncanplay = async () => {
      try {
        await a.play();
        setStatus(`✅ Playing ${track.title}`);
      } catch (e: any) {
        setStatus(`❌ play() rejected: ${e?.name || e}`);
      }
    };

    a.onerror = () => {
      console.warn("Audio error for", url, a.error);
      setStatus(`❌ Cannot play: ${a.error?.code} ${a.error?.message || ""}`);
    };

    setCurrent(track);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <h1 className="text-2xl font-bold mb-4 text-cyan-300">
        🎧 DeepWavz Audio Test Harness
      </h1>
      <p className="text-sm text-gray-400 mb-4">
        Select a track to test raw playback directly from <code>public/audio/</code>.
      </p>

      <div className="space-y-2">
        {tracks.map((t, i) => (
          <button
            key={i}
            onClick={() => playTrack(t)}
            className="w-full text-left px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10"
          >
            <div className="font-medium">{t.title}</div>
            <div className="text-sm text-gray-400">{t.artist}</div>
          </button>
        ))}
      </div>

      <div className="mt-6 text-sm text-amber-300">{status}</div>

      <audio ref={audioRef} controls className="mt-4 w-full" />
    </div>
  );
}
