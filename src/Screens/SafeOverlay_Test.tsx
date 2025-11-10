// 🌊 DeepWavz — SafeOverlay_Test.tsx
// -----------------------------------------------------------------------------
// Test harness for SafeOverlayTemplate. Press button to mount overlay.
// -----------------------------------------------------------------------------

import React, { useState } from "react";
import SafeOverlayTemplate from "@/Foundations/SafeOverlayTemplate";

export default function SafeOverlay_Test() {
  const [showOverlay, setShowOverlay] = useState(false);

  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-cyan-800 text-white">
      <button
        onClick={() => setShowOverlay((v) => !v)}
        className="bg-cyan-600 px-6 py-3 rounded-xl hover:bg-cyan-500 transition"
      >
        {showOverlay ? "Hide Overlay" : "Show Overlay"}
      </button>

      {showOverlay && (
        <SafeOverlayTemplate title="Test Overlay">
          <p>This overlay mounts safely, even with motion enabled.</p>
        </SafeOverlayTemplate>
      )}
    </div>
  );
}
