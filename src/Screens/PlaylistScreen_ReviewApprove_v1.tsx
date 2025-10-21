// PlaylistScreen_ReviewApprove_v1.tsx
// DeepWavz — Interactive playlist review/modify/approve screen
// Safe standalone file. Not wired to navigation yet.
// Oct 20, 2025 (restored)

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist } from "../utils/playlistBuilder_v1_ProtocolStable_v2";

type Track = {
  title: string;
  artist: string;
  moodFit: number;
  energy: number;
  valence: number;
  url: string;
};

type Props = {
  currentMood?: string;
  desiredMood?: string;
  environment?: string;
  activity?: string;
  duration?: number;
  discovery?: number;
  sourceMode?: "streaming" | "local";
  onBack?: () => void;
  onFinish?: () => void;
};

// Utility: make a stable seed “key” for remixing
function seedFromJourney(j: Record<string, any>) {
  return JSON.stringify([
    j.currentMood,
    j.desiredMood,
    j.environment,
    j.activity,
    j.duration,
    j.discovery,
    j.sourceMode,
  ]);
}

export default function PlaylistScreen_ReviewApprove_v1(props: Props) {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Meditating",
    duration = 30,
    discovery = 50,
    sourceMode = "streaming",
    onBack,
  } = props;

  const navigate = useNavigate();

  const journey = useMemo(
    () => ({
      currentMood,
      desiredMood,
      environment,
      activity,
      duration,
      discovery,
      sourceMode,
    }),
    [currentMood, desiredMood, environment, activity, duration, discovery, sourceMode]
  );

  const [tracks, setTracks] = useState<Track[]>([]);
  const [approved, setApproved] = useState<Record<number, boolean | null>>({});
  const [hasChanges, setHasChanges] = useState(false);
  const [busy, setBusy] = useState(false);

  // Initial build (safe mock builder)
  useEffect(() => {
    const initial = buildPlaylist(journey);
    setTracks(initial);
    // reset approvals
    const initApproved: Record<number, boolean | null> = {};
    initial.forEach((_, i) => (initApproved[i] = null));
    setApproved(initApproved);
    setHasChanges(false);
  }, [/* force rebuild if journey changes */ seedFromJourney(journey)]);

  const anyRejected = useMemo(
    () => Object.values(approved).some((v) => v === false),
    [approved]
  );

  const toggleApprove = (idx: number, value: boolean) => {
    setApproved((prev) => {
      const next = { ...prev, [idx]: prev[idx] === value ? null : value };
      setHasChanges(true);
      return next;
    });
  };

  const remixRejected = async () => {
    if (!anyRejected) return;
    setBusy(true);
    try {
      // Build a fresh candidate list, then replace only rejected indices
      const fresh = buildPlaylist(journey);
      setTracks((prev) =>
        prev.map((t, i) => (approved[i] === false ? fresh[i] ?? t : t))
      );
      // Reset approvals for replaced items
      setApproved((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((k) => {
          const i = Number(k);
          if (next[i] === false) next[i] = null;
        });
        return next;
      });
      setHasChanges(true);
    } finally {
      setBusy(false);
    }
  };

  const startJourney = () => {
    // Keep the ordering; drop only explicit rejects
    const finalList = tracks.filter((_, i) => approved[i] !== false);
    // Persist for NowPlaying
    localStorage.setItem("deepwavzPlaylist", JSON.stringify(finalList));
    localStorage.setItem("deepwavzJourney", JSON.stringify(journey));
    navigate("/nowplaying");
  };

  const goBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b16] via-[#0e1424] to-[#0c1a2a] text-white flex flex-col items-center px-4 py-8">
      {/* Header */}
      <div className="w-full max-w-[720px] text-center mb-4">
        <h1 className="text-2xl font-semibold text-cyan-300">Your Journey</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Duration {duration} min • Discovery {Math.round(discovery)}%
        </p>
        <p className="text-[12px] text-neutral-400 mt-1">
          {currentMood} → <span className="text-pink-400">{desiredMood}</span> ·{" "}
          {activity} @ {environment}
        </p>
      </div>

      {/* List */}
      <div className="w-full max-w-[720px] bg-black/35 border border-white/10 rounded-2xl shadow-xl p-4">
        <ul className="space-y-3">
          {tracks.map((t, i) => {
            const state = approved[i]; // true, false, or null
            const isApproved = state === true;
            const isRejected = state === false;

            return (
              <li
                key={`${t.title}-${i}`}
                className={`flex items-center justify-between gap-3 px-3 py-3 rounded-xl transition
                  ${isRejected ? "bg-amber-500/10 border border-amber-400/40" : "bg-white/5 border border-white/10"}
                  ${isApproved ? "ring-1 ring-cyan-400/60" : ""}`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{t.title}</p>
                  <p className="text-xs text-neutral-400 truncate">{t.artist}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Approve (blue) */}
                  <button
                    onClick={() => toggleApprove(i, true)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition
                      ${isApproved ? "bg-cyan-600 border-cyan-400 text-white" : "bg-transparent border-cyan-400/60 text-cyan-300 hover:bg-cyan-500/10"}`}
                    title="Approve"
                  >
                    🎵
                  </button>

                  {/* Reject / Replace (amber) */}
                  <button
                    onClick={() => toggleApprove(i, false)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition
                      ${isRejected ? "bg-amber-600 border-amber-400 text-white" : "bg-transparent border-amber-400/60 text-amber-300 hover:bg-amber-500/10"}`}
                    title="Reject / Replace"
                  >
                    🎶
                  </button>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Actions */}
        <div className="flex items-center justify-between mt-5">
          <button
            onClick={goBack}
            className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 hover:bg-white/20 border border-white/10"
          >
            ← Back
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={remixRejected}
              disabled={!anyRejected || busy}
              className={`px-4 py-2 rounded-full text-sm font-semibold border transition
                ${
                  anyRejected && !busy
                    ? "bg-amber-600 border-amber-400 text-white hover:bg-amber-500"
                    : "bg-white/5 border-white/10 text-neutral-400 cursor-not-allowed"
                }`}
            >
              {busy ? "Remixing…" : "Remix Rejected"}
            </button>

            <button
              onClick={startJourney}
              className="px-5 py-2 rounded-full text-sm font-semibold bg-cyan-600 hover:bg-cyan-700 shadow-md"
            >
              ▶ Start Journey
            </button>
          </div>
        </div>

        {hasChanges ? (
          <p className="text-[11px] text-neutral-400 mt-3">
            Changes saved locally. You can revise again later.
          </p>
        ) : (
          <p className="text-[11px] text-neutral-500 mt-3">
            Tip: Approve the songs you like (🎵) and reject ones to replace (🎶).
          </p>
        )}
      </div>
    </div>
  );
}
