// 🎵 PlaylistScreen_ReviewApprove_v3_9K_CaptainsCabin_StableLogic_ActiveBuilder_Dec11_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Captain’s Cabin (LFEO) — Stable Playlist Review + Active Builder Bridge
//    • Uses single playlistBuilder_active entrypoint
//    • Correctly handles BOTH return shapes:
//         - Array<Track>
//         - { playlist: Array<Track>, ... }
//    • Smart Restore (dw_current_playlist + journey/selection signatures)
//    • Selective Remix, Reorder, Playlist Title, Compass overlay preserved
// -----------------------------------------------------------------------------
// 🔐 Huber Protocol — LFEO (Leave File, Edits Only)
//    • No rewrites of App, NowPlaying, DeepwavzUI, or builder internals
//    • This screen only calls buildPlaylist(journey, opts) and respects result
// -----------------------------------------------------------------------------

console.log("📌 PSRA FIXED FILE LOADED");

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getSpotifyAccessToken } from "@/Integrations/spotifyAuth_PKCE";
import fullSail from "@/assets/emotions/full_sail.png";
import { EMOTION_MAP } from "@/Foundations/emotionOptions";

// ✅ Single, stable builder bridge
import { buildPlaylist } from "@/Foundations/playlistBuilder_active";

// 🔴 FIX: restore missing safeParse helper
function safeParse(str: string | null, fallback: any = null) {
  try {
    return str ? JSON.parse(str) : fallback;
  } catch {
    return fallback;
  }
}

const CANONICAL_GENRES = [
  "Ambient",
  "Broadway",
  "Children",
  "Country",
  "Electronic",
  "Film Score",
  "Folk",
  "Hip Hop / R&B",
  "Indie",
  "Jazz / Blues",
  "Metal",
  "New Age",
  "Rock",
  "Seasonal",
  "Spa",
  "Standards",
  "World",
  "Other",
];

type Track = any;

export default function PlaylistScreen_ReviewApprove() {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const spotifyAccessToken = localStorage.getItem("spotify_access_token");

  const [journey, setJourney] = useState<any>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  // 🆕 STORE SLOT POOLS FOR INSTANT REMIX
  const [slotPools, setSlotPools] = useState<any[]>([]);

  console.log("🛳 PlaylistScreen_ReviewApprove mounted (Fixed)");

  // ---------------------------------------------------------------------------
  // 🧭 Load journey (from nav, localStorage, or default)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const fromNav = (location.state as any)?.journey || null;
    const fromStorage = localStorage.getItem("dw_current_journey");
    const parsed = fromStorage ? safeParse(fromStorage) : null;

    const j =
      fromNav ||
      parsed || {
        currentMood: "Neutral",
        desiredMood: "Calm",
        environment: "Home",
        activity: "Relaxing",
        duration: 30,
        discovery: 50,
        sourceMode: "local",
      };

    setJourney(j);
  }, [location.state]);

  // ---------------------------------------------------------------------------
  // 🧠 Restore unified selection + auto-sync
  // ---------------------------------------------------------------------------
  function loadSelections() {
    const unified = localStorage.getItem("dw_current_selection");
    if (unified) {
      const parsed = safeParse(unified);
      if (parsed) {
        setSelectedGenres(parsed.genres || []);
        setSelectedArtists(parsed.artists || []);
        setSelectedTracks(parsed.tracks || []);
        console.log("📦 Synced unified selection →", parsed);
        return;
      }
    }

    // Legacy fallback
    const legacy = safeParse(
      localStorage.getItem("dw_library_selectedGenres") || "[]"
    );
    if (Array.isArray(legacy)) setSelectedGenres(legacy);
  }

  useEffect(() => {
    loadSelections();
    const handleStorage = (e: StorageEvent) => {
      if (e.key === "dw_current_selection") {
        console.log("🔔 Selection change detected, reloading...");
        loadSelections();
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

// ---------------------------------------------------------------------------
// 🎵 Build playlist (Smart Restore + Active Builder bridge)
// ---------------------------------------------------------------------------
useEffect(() => {
  async function run() {
    if (!journey) {
      console.log("📋 PlaylistReview: run() aborted — no journey yet");
      return;
    }

    console.log("📋 PlaylistReview: run() starting", {
      journey,
      selectedGenres,
      selectedArtists,
      selectedTracks,
    });

    setLoading(true);

    // -------------------------------------------------------------------
    // 🎛 REMIX HYDRATE MODE (Saved Playlist → Playlist Review)
    // -------------------------------------------------------------------

    const remixFromSaved = sessionStorage.getItem("dw_remix_from_saved");

    if (remixFromSaved) {
      const existingPlaylist = safeParse(
        localStorage.getItem("dw_current_playlist"),
        []
      );

      if (
        Array.isArray(existingPlaylist) &&
        existingPlaylist.length > 0
      ) {
        console.log(
          "🎛 Remix Hydrate Mode — using existing saved playlist"
        );

        setPlaylist(existingPlaylist);
        setLoading(false);

        // 🔵 consume one-shot flag
        sessionStorage.removeItem("dw_remix_from_saved");

        return;
      }

      console.log(
        "⚠️ Remix Hydrate requested but playlist missing — falling back to builder"
      );
    }

    // 🔐 Signatures for Smart Restore
    const currentJourneySig = JSON.stringify(journey || {});
    const currentSelectionSig = JSON.stringify({
      genres: selectedGenres,
      artists: selectedArtists,
      tracks: selectedTracks,
    });

    const saved = localStorage.getItem("dw_current_playlist");
    const savedJourneySig = localStorage.getItem(
      "dw_last_playlist_journey_sig"
    );
    const savedSelectionSig = localStorage.getItem(
      "dw_last_playlist_selection_sig"
    );

    // 🧠 Smart Restore — only if everything matches and playlist non-empty
    if (
      saved &&
      savedJourneySig &&
      savedSelectionSig &&
      savedJourneySig === currentJourneySig &&
      savedSelectionSig === currentSelectionSig
    ) {
      const parsed = safeParse(saved);

      // ONLY restore if the old playlist actually has tracks
      if (Array.isArray(parsed) && parsed.length > 0) {
        console.log(
          "✅ Smart restore: using existing playlist for unchanged journey + selection"
        );
        setPlaylist(parsed);
        setLoading(false);
        return;
      }

      // Otherwise fall through and rebuild normally
      console.log(
        "ℹ️ Smart restore skipped — empty or invalid playlist, rebuilding…"
      );
    } else {
      console.log("🧠 Smart restore skipped or signatures changed", {
        savedJourneySig,
        currentJourneySig,
        savedSelectionSig,
        currentSelectionSig,
      });
    }

    try {
      // 🔗 Pass selections into journey for builder
      const j: any = {
        ...journey,
        selectedGenres,
        selectedArtists,
        selectedTracks,
      };

      const result: any = await buildPlaylist(j, {
        remixMode: false,
        source: "spotify",
        spotifyAccessToken,
      });

      // 🆕 STORE SLOT POOLS FOR FUTURE REMIX (safe)
      if (result && typeof result === "object" && Array.isArray(result.slotPools)) {
        setSlotPools(result.slotPools);
      }

      // -------------------------------------------------------------------
      // Shape-safe handling
      // -------------------------------------------------------------------
      let newPlaylist: Track[] = [];

      if (Array.isArray(result)) {
        newPlaylist = result;
      } else if (result && Array.isArray(result.playlist)) {
        newPlaylist = result.playlist;
      }

      if (!Array.isArray(newPlaylist) || newPlaylist.length === 0) {
        console.warn("⚠️ Playlist builder returned empty result", result);
        setPlaylist([]);
        setLoading(false);
        return;
      }

      setPlaylist(newPlaylist);

      localStorage.setItem(
        "dw_current_playlist",
        JSON.stringify(newPlaylist)
      );
      localStorage.setItem(
        "dw_last_playlist_journey_sig",
        currentJourneySig
      );
      localStorage.setItem(
        "dw_last_playlist_selection_sig",
        currentSelectionSig
      );

      console.log("🎧 Playlist built successfully:", newPlaylist.length);
    } catch (e) {
      console.error("⚠️ Playlist build failed:", e);
      setPlaylist([]);
    } finally {
      setLoading(false);
    }
  }

  run();
}, [journey, selectedGenres, selectedArtists, selectedTracks]);

  // ---------------------------------------------------------------------------
  // 🎛 Genre helpers — availableToAdd / persistSelections / add/remove
  // ---------------------------------------------------------------------------
  const availableToAdd = useMemo(
    () => CANONICAL_GENRES.filter((g) => !selectedGenres.includes(g)),
    [selectedGenres]
  );

  function persistSelections(
    genres: string[],
    artists: string[],
    tracks: string[]
  ) {
    const payload = { genres, artists, tracks };
    localStorage.setItem("dw_current_selection", JSON.stringify(payload));
    localStorage.setItem("dw_library_selectedGenres", JSON.stringify(genres));
  }

  function addGenre(g: string) {
    if (!selectedGenres.includes(g)) {
      const next = [...selectedGenres, g];
      setSelectedGenres(next);
      persistSelections(next, selectedArtists, selectedTracks);
    }
  }

  function removeGenre(g: string) {
    setSelectedGenres((prev) => {
      const next = prev.filter((x) => x !== g);
      persistSelections(next, selectedArtists, selectedTracks);
      return next;
    });
  }

// ---------------------------------------------------------------------------
// 🎧 REMIX — uses the SAME builder + shape-safe handling
// ---------------------------------------------------------------------------
function handleRemix(triggerIndexes?: number[]) {
  // Normalize rejected indexes to a guaranteed array
  const rejectedIndexes: number[] = Array.isArray(triggerIndexes)
    ? triggerIndexes
    : playlist
        .map((t: any, i: number) => (t.rejected ? i : -1))
        .filter((i: number) => i !== -1);

  if (rejectedIndexes.length === 0 || remixing) return;

  const rejected = rejectedIndexes.map((i) => {
    const t = playlist[i];
    return `${t?.title}-${t?.artist}`;
  });

  setRemixing(true);

  // -------------------------------------------------------------------
// 🆕 FAST SLOT REMIX (uses stored slotPools)
// -------------------------------------------------------------------
if (Array.isArray(slotPools) && slotPools.length > 0 && rejectedIndexes.length > 0) {
  console.log("⚡ Instant slot remix using slotPools");

  setPlaylist((prev) => {
    const updated = [...prev];

    rejectedIndexes.forEach((idx) => {
      const poolObj = slotPools.find((p: any) => p?.slotIndex === idx);
      const pool = Array.isArray(poolObj?.candidates) ? poolObj.candidates : [];

      if (!pool.length) return;

      const currentId = prev[idx]?.id;

      // remove current track from pool
      const filtered = pool.filter((t: any) => t?.id !== currentId);
      if (!filtered.length) return;

      const replacement =
        filtered[Math.floor(Math.random() * filtered.length)];

      updated[idx] = {
        ...replacement,
        remixed: true,
        rejected: false,
      };
    });

    localStorage.setItem(
      "dw_current_playlist",
      JSON.stringify(updated)
    );

    console.log(
      "⚡ Instant Remix complete — replaced",
      rejectedIndexes.length,
      "tracks"
    );

    return updated;
  });

  setRemixing(false);
  return;
}

(async () => {
  try {
    const j: any = {
      ...journey,
      selectedGenres,
      selectedArtists,
      selectedTracks,
      existingPlaylist: playlist,
    };

    const rebuiltResult: any = await buildPlaylist(j, {
      rejectedTracks: rejected,
      remixMode: true,
    });

    let rebuiltPlaylist: Track[] = [];

    if (Array.isArray(rebuiltResult)) {
      rebuiltPlaylist = rebuiltResult;
    } else if (rebuiltResult && Array.isArray(rebuiltResult.playlist)) {
      rebuiltPlaylist = rebuiltResult.playlist;
    } else {
      console.warn(
        "⚠️ Selective Remix: builder returned unexpected shape",
        rebuiltResult
      );
      return;
    }

    if (rebuiltPlaylist.length === 0) return;

    setPlaylist((prev) => {
      const updated = prev.map((track, i) =>
        rejectedIndexes.includes(i)
          ? {
              ...rebuiltPlaylist[i % rebuiltPlaylist.length],
              remixed: true,
              rejected: false,
            }
          : track
      );

      localStorage.setItem(
        "dw_current_playlist",
        JSON.stringify(updated)
      );

      console.log(
        "🎧 Selective Remix complete — replaced",
        rejectedIndexes.length,
        "tracks"
      );

      return updated;
    });
  } catch (e) {
    console.error("⚠️ Selective Remix failed:", e);
  } finally {
    setRemixing(false);
  }
})();
}

function toggleReject(idx: number) {
  setPlaylist((prev) => {
    const next = prev.map((t: any, i: number) =>
      i === idx ? { ...t, rejected: !t.rejected } : t
    );

    // Trigger remix ONLY when entering rejected state
   if (!prev[idx]?.rejected && next[idx]?.rejected) {
  setTimeout(() => {
    handleRemix([idx]);
  }, 120);
}
    return next;
  });
}

// ---------------------------------------------------------------------------
// 🔼🔽 Reorder helpers
// ---------------------------------------------------------------------------

  function moveTrackUp(index: number) {
    setPlaylist((prev) => {
      if (index <= 0 || index >= prev.length) return prev;
      const next = [...prev];
      const tmp = next[index - 1];
      next[index - 1] = next[index];
      next[index] = tmp;
      localStorage.setItem("dw_current_playlist", JSON.stringify(next));
      return next;
    });
  }

  function moveTrackDown(index: number) {
    setPlaylist((prev) => {
      if (index < 0 || index >= prev.length - 1) return prev;
      const next = [...prev];
      const tmp = next[index + 1];
      next[index + 1] = next[index];
      next[index] = tmp;
      localStorage.setItem("dw_current_playlist", JSON.stringify(next));
      return next;
    });
  }

// ---------------------------------------------------------------------------
// 🚀 Continue to Now Playing
// ---------------------------------------------------------------------------
async function handleContinue() {
  localStorage.setItem("dw_current_playlist", JSON.stringify(playlist));

  try {
    const journeySig = JSON.stringify(journey || {});
    const selectionSig = JSON.stringify({
      genres: selectedGenres,
      artists: selectedArtists,
      tracks: selectedTracks,
    });
    localStorage.setItem("dw_last_playlist_journey_sig", journeySig);
    localStorage.setItem("dw_last_playlist_selection_sig", selectionSig);
  } catch (e) {
    console.warn("⚠️ Failed to persist playlist signatures:", e);
  }

  const serialized = JSON.stringify(playlist);
  sessionStorage.setItem("finalPlaylist", serialized);

  const verify = sessionStorage.getItem("finalPlaylist");
  console.log("🧪 finalPlaylist write check:", verify?.length);

  let safeJourney: any = { ...(journey || {}) };

  try {
    const existing = JSON.parse(sessionStorage.getItem("currentJourney") || "{}");

    if (!safeJourney.spotifyPlaylistUri && existing?.spotifyPlaylistUri) {
      safeJourney.spotifyPlaylistUri = existing.spotifyPlaylistUri;
    }
  } catch (e) {
    console.warn("⚠️ Failed to merge spotifyPlaylistUri:", e);
  }

  sessionStorage.setItem("currentJourney", JSON.stringify(safeJourney));

// =========================================================
// 🍎 iPhone Lite — HARD RESET + PLAY (PL2 replaces PL1)
// =========================================================
const isIPhone = /iPhone/i.test(navigator.userAgent);

if (isIPhone) {
  localStorage.setItem("dw_mode", "lite");

  const token = getSpotifyAccessToken();

  if (!token) {
    alert("Spotify not connected");
    return;
  }

  const uris = (playlist || [])
    .map((t: any) => t?.uri || t?.spotifyUri)
    .filter(Boolean);

  if (!uris.length) {
    alert("No tracks to play");
    return;
  }

  try {
    // 🔴 STEP 1 — HARD RESET DEVICE (kills PL1 context)
    await fetch("https://api.spotify.com/v1/me/player", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        play: false,
      }),
    });

    // 🔴 STEP 2 — FORCE NEW PLAYLIST (PL2)
    await fetch("https://api.spotify.com/v1/me/player/play", {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        uris,
        offset: { position: 0 },
        position_ms: 0,
      }),
    });

    console.log("🍎 iPhone → PL2 started (replaced PL1)");

    window.location.href = "spotify:";

  } catch (e) {
    console.warn("⚠️ iPhone Spotify play failed:", e);
  }

  return; // ⛔ STOP — do not navigate
}
// =========================================================
  // ✅ MAC PATH (UNCHANGED)
  navigate("/now-playing", { state: { journey: safeJourney, playlist } });
}

// ---------------------------------------------------------------------------
// ⏳ Loading Gate — only show while building
// ---------------------------------------------------------------------------
  if (loading) {
    console.log("🔥 PSRA FIXED: loading gate active");
    return (
      <div className="flex items-center justify-center h-screen bg-[#0a0b16] text-white">
        Building your playlist…
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 🌅 Captain’s Cabin Visual Layer (UI unchanged)
  // ---------------------------------------------------------------------------
  console.log(
    "🔥 PSRA FIXED: main return() — playlist length =",
    playlist.length
  );

  return (
    <div className="relative min-h-screen text-white overflow-hidden flex flex-col items-center justify-start">
      {/* Rocking BACKGROUND */}
      <motion.div
        className="absolute inset-0 z-0 bg-gradient-to-b from-[#070b1b] to-[#0b1025]"
        animate={{ rotate: [0, 0.5, 0, -0.5, 0] }}
        transition={{ duration: 60, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Golden Header */}
      <div className="relative z-20 mt-6 mb-2 text-center">
        <motion.h1
          className="text-2xl font-bold text-amber-300 drop-shadow-[0_0_10px_rgba(255,200,120,0.6)]"
          style={{
            textShadow:
              "0 0 8px rgba(255,200,100,0.8), 0 0 20px rgba(255,180,60,0.4)",
            opacity: 0.9,
          }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        >
          Captain’s Cabin
        </motion.h1>
      </div>

      {/* Playlist title */}
      {journey?.playlistTitle && (
        <div className="relative z-20 text-[13px] font-semibold text-amber-200 mb-[-4px] text-center">
          {journey?.playlistTitle}
        </div>
      )}

      {/* Compass Overlay */}
      <motion.div
        className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none"
        animate={{ rotate: [0, 0.5, 0, -0.5, 0] }}
        transition={{ duration: 60, repeat: Infinity, ease: "easeInOut" }}
      >
        <motion.img
          src="/assets/Compass Raw.png"
          alt="Captain's Compass"
          className="w-[52%] max-w-2xl"
          style={{
            opacity: 0.25,
            filter: "drop-shadow(0 0 60px rgba(255,200,80,0.6))",
            mixBlendMode: "normal",
          }}
          animate={{ scale: [1, 1.008, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>

   {/* Playlist UI */}
<div className="relative z-30 w-full flex flex-col items-center px-6 py-8">
  <h1 className="text-xl text-cyan-400 mb-1">🎵 Playlist Review</h1>
  <p className="text-sm text-gray-300 mb-3 text-center">
    From <span className="text-cyan-400">
      {EMOTION_MAP[journey?.currentMood]?.label || journey?.currentMood}
    </span> →{" "}
    <span className="text-amber-400">
      {EMOTION_MAP[journey?.desiredMood]?.label || journey?.desiredMood}
    </span> ·{" "}
    {journey?.activity} in {journey?.environment}
  </p>
        {/* GENRES */}
        <div className="flex flex-wrap justify-center gap-2 mb-6 relative w-full max-w-2xl">
          {selectedGenres.map((g) => (
            <button
              key={g}
              onClick={() => removeGenre(g)}
              className="px-3 py-1 rounded-full text-sm font-medium transition-all bg-gradient-to-r from-[#00e0ff40] to-[#0088ff40] border border-cyan-400/40 text-cyan-200 shadow-[0_0_8px_rgba(0,255,255,0.4)] hover:shadow-[0_0_12px_rgba(0,255,255,0.7)]"
              title="Click to remove"
            >
              🎵 {g}
            </button>
          ))}

          {/* Add Genre */}
          <div className="w-full flex justify-center mt-2" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="px-3 py-1 rounded-full bg-white/10 text-cyan-300 text-sm hover:bg-white/20 border border-cyan-300/30"
            >
              + Add Genre ({selectedGenres.length})
            </button>

            {showDropdown && (
              <div
                className={`absolute left-1/2 transform -translate-x-1/2 mt-2 max-h-48 overflow-y-auto w-48 bg-[#151726] border border-white/10 rounded-lg shadow-lg z-50 transition-opacity duration-400 ${
                  fadeOut ? "opacity-0" : "opacity-100"
                }`}
              >
                {availableToAdd.map((g) => (
                  <div
                    key={g}
                    onClick={() => addGenre(g)}
                    className="px-3 py-2 text-sm cursor-pointer text-gray-300 hover:bg-cyan-600/20 hover:text-cyan-200 transition-all"
                  >
                    {g}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* PLAYLIST */}
        <div className="w-full max-w-md rounded-xl overflow-hidden shadow-[0_0_10px_rgba(255,255,255,0.05)] backdrop-blur-md bg-white/5">
         {playlist.map((t: any, idx: number) => (
  console.log("🧪 UI TRACK GENRE CHECK", {
    idx,
    title: t.title,
    primaryGenre: t.primaryGenre,
    dwGenreIntent: t.dwGenreIntent,
    keys: Object.keys(t),
  }),

            <div
              key={idx}
              className={`flex justify-between items-center px-4 py-3 ${
                idx % 2 === 0 ? "bg-[#0f101c]/60" : "bg-[#151726]/60"
              } border-b border-white/10`}
            >
            <div className="flex-1 min-w-0 pr-3">
  <p className="text-sm font-semibold text-neutral-100 truncate max-w-[80%]">
    {t.title}
  </p>
  <p className="text-xs text-gray-400 truncate max-w-[80%]">
    {t.artist || "AI Curated"} · {t.primaryGenre ?? t.dwGenreIntent?.[0] ?? "Unknown"}
  </p>
</div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleReject(idx)}
                  className="w-8 h-8 rounded-full flex items-center justify-center transform transition-transform duration-500"
                  style={{
                    background: t.rejected
                      ? "radial-gradient(circle, rgba(255,130,180,0.6) 0%, rgba(255,130,180,0.3) 60%, rgba(255,255,255,0.15) 100%)"
                      : "radial-gradient(circle, rgba(0,255,255,0.5) 0%, rgba(0,255,255,0.25) 60%, rgba(255,255,255,0.15) 100%)",
                    boxShadow: t.rejected
                      ? "0 0 16px rgba(255,130,180,0.8)"
                      : "0 0 16px rgba(0,255,255,0.8)",
                  }}
                  title={t.rejected ? "Rejected" : "Keep"}
                >
                  <span
                    style={{
                      fontSize: 18,
                      color: "black",
                      transition: "transform 0.5s ease",
                      transform: t.rejected ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  >
                    🎵
                  </span>
                </button>

                <button
                  onClick={() => moveTrackUp(idx)}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold text-black bg-gradient-to-br from-amber-300 to-amber-500 border border-amber-200/80 shadow-[0_0_8px_rgba(251,191,36,0.7)] hover:brightness-110 transition disabled:opacity-40 disabled:shadow-none"
                  title="Move up"
                  disabled={idx === 0}
                >
                  ▲
                </button>
                <button
                  onClick={() => moveTrackDown(idx)}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold text-black bg-gradient-to-br from-amber-300 to-amber-500 border border-amber-200/80 shadow-[0_0_8px_rgba(251,191,36,0.7)] hover:brightness-110 transition disabled:opacity-40 disabled:shadow-none"
                  title="Move down"
                  disabled={idx === playlist.length - 1}
                >
                  ▼
                </button>
              </div>
            </div>
          ))}
        </div>


{/* CONTROLS */}
<div className="flex flex-wrap justify-center gap-3 mt-6">

  {typeof window !== "undefined" && localStorage.getItem("dw_mode") === "lite" ? (
    <button
      onClick={async () => {
        console.log("🍎 Lite → activate Spotify first");

        const token = getSpotifyAccessToken();

        if (!token) {
          alert("Spotify not connected");
          return;
        }

        const uris = (playlist || [])
          .map((t: any) => t?.uri || t?.spotifyUri)
          .filter(Boolean);

        if (!uris.length) {
          alert("No tracks to play");
          return;
        }

        // 🟢 STEP 1 — OPEN SPOTIFY FIRST
        window.location.href = "spotify:";

        // 🟢 STEP 2 — WAIT, THEN PUSH PLAYLIST
        setTimeout(async () => {
          try {
            await fetch("https://api.spotify.com/v1/me/player/play", {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                uris,
                offset: { position: 0 },
                position_ms: 0,
              }),
            });

            console.log("🍎 Playlist pushed to Spotify");
          } catch (e) {
            console.warn("⚠️ Spotify play failed:", e);
          }
        }, 1500);
      }}
      className="bg-green-500 text-white font-semibold px-4 py-1.5 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.7)] flex items-center gap-2"
    >
      <img src={fullSail} alt="sail" className="w-5 h-5 object-contain" />
      <span className="text-sm">▶ Continue to Spotify</span>
    </button>
  ) : (
    <button
      onClick={handleContinue}
      className="bg-amber-400 text-white font-semibold px-4 py-1.5 rounded-full shadow-[0_0_8px_rgba(255,193,7,0.5)] flex items-center gap-2"
    >
      <img src={fullSail} alt="sail" className="w-5 h-5 object-contain" />
      <span className="text-sm">Continue Journey</span>
    </button>
  )}

</div>

<p className="text-xs text-gray-500 mt-3">
  Tap 🎵 to reject (pink glow), then Remix to replace. Use ▲ / ▼ to
  fine-tune the order before you sail.
</p>
</div>
</div>
);
}
// -----------------------------------------------------------------------------
// 🔏 Huber Protocol Footer Verification — LFEO
// File Integrity:
//   • Only changed:
//       - Builder wiring now calls buildPlaylist(j, opts) from playlistBuilder_active
//       - Result handling is shape-safe (Array OR { playlist })
//       - Remix path uses same builder + shape-safe decode
//   • All UI layout, styles, and navigation preserved
//   • Smart Restore preserved (dw_current_playlist + signatures)
// Compatibility:
//   • playlistBuilder_active v4H_SlopeEngine_DeepWavz_Nov26_2025
//   • MusicLibrary_v12C / v21F
//   • NowPlaying_LidoDeck_v4D_HarborShines_FeedbackAligned
// Tag: v3_9K_CaptainsCabin_ActiveBuilderBridge_Dec11_2025
// -----------------------------------------------------------------------------
