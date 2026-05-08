// 🎧 TopArtistsScreen_v1 — Jan16 Pilot Build
// 🔐 Huber Protocol — Non‑destructive additive build (new file)
// This screen lets users pick their preferred artists (Top‑100 Bench)
// Saved to: localStorage → dw_user_artistBench

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// Temporary static Top‑100 artist list
// (Later we can auto‑generate this using Spotify preferences)
const TOP_ARTISTS: string[] = [
  "Taylor Swift", "Drake", "Billie Eilish", "Bad Bunny", "Metallica",
  "Queen", "Imagine Dragons", "Post Malone", "Beyoncé", "The Weeknd",
  "Kendrick Lamar", "Ariana Grande", "Coldplay", "Luke Combs", "Eminem",
  "Doja Cat", "SZA", "Harry Styles", "Zach Bryan", "Fleetwood Mac",
  "Kanye West", "Olivia Rodrigo", "Morgan Wallen", "Red Hot Chili Peppers",
  "Lady Gaga", "Rihanna", "Justin Bieber", "Ed Sheeran", "Dua Lipa",
  "Foo Fighters", "Bruno Mars", "Sam Smith", "Muse", "The Chainsmokers",
  "Lana Del Rey", "Kane Brown", "Hozier", "Phoebe Bridgers", "J. Cole",
  "Justin Timberlake", "David Guetta", "Pitbull", "Shakira", "J Balvin",
  "Maroon 5", "Pink Floyd", "AC/DC", "U2", "Journey",
  "Rüfüs Du Sol", "ODESZA", "Avicii", "Kygo", "Illenium",
  "Future", "21 Savage", "Travis Scott", "Childish Gambino",
  "Tame Impala", "The Killers", "Paramore", "Green Day", "blink‑182",
  "Nirvana", "Pearl Jam", "Soundgarden", "Linkin Park", "Tool",
  "Bon Iver", "James Blake", "Leon Bridges", "Noah Kahan", "Vance Joy",
  "Zedd", "Calvin Harris", "Tiesto", "Marshmello",
  "Selena Gomez", "Adele", "Shania Twain", "Carrie Underwood",
  "Grupo Frontera", "Peso Pluma", "Karol G", "Rosalía", "Jay‑Z",
  "Miley Cyrus", "Lewis Capaldi", "Norah Jones", "John Mayer",
];

export default function TopArtistsScreen() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string[]>([]);

  // Load saved bench
  useEffect(() => {
    const raw = localStorage.getItem("dw_user_artistBench");
    if (raw) {
      try {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) setSelected(arr);
      } catch {}
    }
  }, []);

  // Toggle selection
  const toggleArtist = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  // Save + return
  const saveAndReturn = () => {
    localStorage.setItem("dw_user_artistBench", JSON.stringify(selected));
    navigate(-1); // return to previous screen
  };

  return (
    <div className="min-h-screen bg-[#0b0e18] text-white px-6 py-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-semibold text-cyan-300">Your Artist Bench</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Pick artists you enjoy — DeepWavz will favor these in playlists.
        </p>
      </div>

      {/* Artist Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
        {TOP_ARTISTS.map((name) => {
          const isOn = selected.includes(name);
          return (
            <button
              key={name}
              onClick={() => toggleArtist(name)}
              className={`px-4 py-3 rounded-xl text-sm font-medium transition-all border
                ${isOn
                  ? "bg-cyan-600 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.6)]"
                  : "bg-white/10 border-white/10 hover:bg-white/20"}
              `}
            >
              {name}
            </button>
          );
        })}
      </div>

      {/* Save Button */}
      <div className="flex justify-center mt-8">
        <button
          onClick={saveAndReturn}
          className="px-6 py-3 rounded-full bg-amber-500 hover:bg-amber-400 text-white font-semibold text-sm shadow-lg border border-amber-300"
        >
          Save & Return
        </button>
      </div>

      <p className="text-center text-[11px] text-neutral-400 mt-4">
        (Optional) Select as many as you want.
      </p>
    </div>
  );
}
