import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  buildPlaylist,
  remixRejectedTracks,
} from "@/Foundations/playlistBuilder_v1_ProtocolStable_v2_Backup_Oct22_2025";

export default function PlaylistScreen_ReviewApprove_v1() {
  const [playlist, setPlaylist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [remixing, setRemixing] = useState(false);
  const [journey, setJourney] = useState<any | null>(null);
  const navigate = useNavigate();

  // 🪶 Load journey dynamically so subtitle updates once localStorage is ready
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("dw_current_journey") || "null");
    if (stored) setJourney(stored);
  }, []);

  // 🧠 Load playlist based on current journey
  useEffect(() => {
    if (!journey) return;
    (async () => {
      setLoading(true);
      try {
        const list = await buildPlaylist(journey);
        setPlaylist(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [journey]);

  // 🎵 Toggle rejection state
  const toggleReject = (index: number) => {
    setPlaylist((p) =>
      p.map((t, i) => (i === index ? { ...t, rejected: !t.rejected } : t))
    );
  };

  // 🎧 Proper remix logic aligned with ProtocolStable_v2.1
  const handleRemix = async () => {
    if (!journey) return;
    try {
      setRemixing(true);
      const rejectedIndices = playlist
        .map((t, i) => (t.rejected ? i : -1))
        .filter((i) => i !== -1);
      if (rejectedIndices.length === 0) return;

      console.log("🎧 Remix call with indices:", rejectedIndices);
      const remixed = await remixRejectedTracks(journey, playlist, rejectedIndices);
      if (Array.isArray(remixed)) setPlaylist(remixed);
      else console.warn("⚠️ remixRejectedTracks returned no array; keeping playlist.");
    } catch (err) {
      console.error("❌ Remix failed:", err);
    } finally {
      setRemixing(false);
    }
  };

  // 🌀 Loading State
  if (loading || !journey)
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0b16",
          color: "white",
        }}
      >
        <p>Loading your journey playlist…</p>
      </div>
    );

  // 🎨 Main Screen Layout
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0b16",
        color: "white",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "24px",
      }}
    >
      <h1 style={{ fontSize: "22px", color: "#22d3ee", marginBottom: 4 }}>
        🎵 Your Journey Playlist
      </h1>

      {/* 🌊 Dynamic subtitle */}
      <p style={{ fontSize: "13px", color: "#bbb", marginBottom: 20 }}>
        From{" "}
        <span style={{ color: "#22d3ee" }}>{journey.currentMood}</span> →{" "}
        <span style={{ color: "#ffc107" }}>{journey.desiredMood}</span> ·{" "}
        {journey.activity || "Loading activity..."} in{" "}
        {journey.environment || "Loading environment..."}
      </p>

      <div
        style={{
          width: "100%",
          maxWidth: 520,
          borderRadius: 12,
          overflow: "hidden",
          boxShadow: "0 0 10px rgba(255,255,255,0.05)",
        }}
      >
        {playlist.map((track, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "12px 16px",
              background: i % 2 === 0 ? "#0f101c" : "#151726",
              borderBottom: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <div>
              <p style={{ fontSize: 14, fontWeight: 600 }}>
                {track.title || `Wave ${i + 1}`}
              </p>
              <p style={{ fontSize: 11, color: "#888" }}>
                {track.artist || "AI Curated"} · {track.mood || "Calm"}
              </p>
            </div>

            <button
              onClick={() => toggleReject(i)}
              title={track.rejected ? "Rejected" : "Keep"}
              style={{
                width: 40,
                height: 40,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                transform: track.rejected ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.4s ease",
              }}
            >
              <span
                style={{
                  fontSize: 26,
                  color: track.rejected ? "#ff6f91" : "#22d3ee",
                  textShadow: track.rejected
                    ? "0 0 10px rgba(255,111,145,0.8)"
                    : "0 0 10px rgba(34,211,238,0.8)",
                  display: "inline-block",
                  transition: "color 0.4s ease, text-shadow 0.4s ease",
                }}
              >
                🎵
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* 🧭 Navigation Buttons */}
      <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
        <button
          onClick={() => navigate("/journey-setup")}
          style={{
            background:
              "linear-gradient(90deg, rgba(255,193,7,1) 0%, rgba(255,218,121,1) 100%)",
            color: "white",
            border: "none",
            borderRadius: 999,
            padding: "8px 20px",
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 0 10px rgba(255,193,7,0.5)",
          }}
        >
          ⤺ Back to Setup
        </button>

        <button
          disabled={!playlist.some((t) => t.rejected) || remixing}
          onClick={handleRemix}
          style={{
            background: playlist.some((t) => t.rejected)
              ? "#22d3ee"
              : "rgba(255,255,255,0.1)",
            color: playlist.some((t) => t.rejected) ? "white" : "#777",
            border: "none",
            borderRadius: 999,
            padding: "8px 20px",
            fontWeight: 600,
            cursor: playlist.some((t) => t.rejected) ? "pointer" : "default",
            boxShadow: playlist.some((t) => t.rejected)
              ? "0 0 10px rgba(34,211,238,0.6)"
              : "none",
            transition: "all 0.3s ease",
          }}
        >
          {remixing ? "Remixing..." : "🎧 Remix"}
        </button>

        <button
          onClick={() => navigate("/now-playing")}
          style={{
            background: "#ffc107",
            color: "white",
            border: "none",
            borderRadius: 999,
            padding: "8px 20px",
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 0 10px rgba(255,193,7,0.5)",
          }}
        >
          🚀 Start Journey
        </button>
      </div>

      <p style={{ fontSize: 11, color: "#888", marginTop: 10 }}>
        Tap 🎵 to reject (pink), then Remix to replace.
      </p>
    </div>
  );
}
