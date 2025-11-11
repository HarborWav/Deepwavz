import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 🌊 DeepWavz — SafeOverlay_Test.tsx
// -----------------------------------------------------------------------------
// Test harness for SafeOverlayTemplate. Press button to mount overlay.
// -----------------------------------------------------------------------------
import { useState } from "react";
import SafeOverlayTemplate from "@/Foundations/SafeOverlayTemplate";
export default function SafeOverlay_Test() {
    const [showOverlay, setShowOverlay] = useState(false);
    return (_jsxs("div", { className: "w-screen h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900 to-cyan-800 text-white", children: [_jsx("button", { onClick: () => setShowOverlay((v) => !v), className: "bg-cyan-600 px-6 py-3 rounded-xl hover:bg-cyan-500 transition", children: showOverlay ? "Hide Overlay" : "Show Overlay" }), showOverlay && (_jsx(SafeOverlayTemplate, { title: "Test Overlay", children: _jsx("p", { children: "This overlay mounts safely, even with motion enabled." }) }))] }));
}
