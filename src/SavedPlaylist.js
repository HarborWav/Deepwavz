import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
const MOCK = [
    {
        id: "j1",
        dateISO: "2025-10-13T08:30:00Z",
        startMood: "Anxious",
        endMood: "Calm",
        activity: "Gym",
        environment: "Gym",
        score: 8,
        comment: "Loved the slow build and soft landing — perfect balance.",
    },
    {
        id: "j2",
        dateISO: "2025-10-12T07:50:00Z",
        startMood: "Tired",
        endMood: "Energized",
        activity: "Commute",
        environment: "Commute",
        score: 9,
        comment: "Pacing lifted me awake without being jarring.",
    },
    {
        id: "j3",
        dateISO: "2025-10-11T22:10:00Z",
        startMood: "Stressed",
        endMood: "Relaxed",
        activity: "Relaxing",
        environment: "Home",
        score: 7,
        comment: "Good vibe overall — a touch too slow mid-journey.",
    },
    {
        id: "j4",
        dateISO: "2025-10-10T10:15:00Z",
        startMood: "Distracted",
        endMood: "Focused",
        activity: "Studying",
        environment: "Office",
        score: 10,
        comment: "Incredible flow — exactly what I needed.",
    },
    {
        id: "j5",
        dateISO: "2025-10-09T17:40:00Z",
        startMood: "Sad",
        endMood: "Inspired",
        activity: "Walking",
        environment: "Outdoors",
        score: 9,
        comment: "Emotionally perfect. World felt bigger again.",
    },
];
function emotionCategory(j) {
    // Group by target mood families
    const end = j.endMood.toLowerCase();
    if (["calm", "peaceful", "relaxed"].some((m) => end.includes(m)))
        return "Calm Journeys 🌊";
    if (["energized", "motivated", "excited"].some((m) => end.includes(m)))
        return "Energize ☀️";
    if (["focused", "inspired"].some((m) => end.includes(m)))
        return "Focus & Inspire 💫";
    if (["relaxed", "sleeping", "sleep"].some((m) => end.includes(m)))
        return "Unwind 🌙";
    return "Other Journeys";
}
function gradientFor(j) {
    // Ocean + sunset hues (no harsh red)
    const cat = emotionCategory(j);
    if (cat.startsWith("Calm"))
        return "from-cyan-500 to-indigo-500";
    if (cat.startsWith("Energize"))
        return "from-amber-400 to-pink-500";
    if (cat.startsWith("Focus"))
        return "from-sky-500 to-violet-500";
    if (cat.startsWith("Unwind"))
        return "from-teal-500 to-purple-500";
    return "from-rose-400 to-fuchsia-500";
}
export default function SavedPlaylist({ onBack, onHome, onPlaySelected, }) {
    const [items, setItems] = useState(MOCK);
    const [selected, setSelected] = useState(new Set());
    const [sortMode, setSortMode] = useState("overall");
    const [viewMode, setViewMode] = useState("tiles");
    const sorted = useMemo(() => {
        if (sortMode === "overall") {
            // best → worst by score; stable fallback to date desc
            return [...items].sort((a, b) => (b.score - a.score) || (new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()));
        }
        // emotion mode: group by endMood category then score desc
        return [...items].sort((a, b) => {
            const ca = emotionCategory(a);
            const cb = emotionCategory(b);
            if (ca === cb)
                return b.score - a.score;
            return ca.localeCompare(cb);
        });
    }, [items, sortMode]);
    const grouped = useMemo(() => {
        if (sortMode !== "emotion")
            return { All: sorted };
        return sorted.reduce((acc, j) => {
            const key = emotionCategory(j);
            if (!acc[key])
                acc[key] = [];
            acc[key].push(j);
            return acc;
        }, {});
    }, [sorted, sortMode]);
    const toggleSelect = (id) => {
        const next = new Set(selected);
        next.has(id) ? next.delete(id) : next.add(id);
        setSelected(next);
    };
    const moveUp = (id) => {
        const idx = items.findIndex((x) => x.id === id);
        if (idx <= 0)
            return;
        const next = [...items];
        const tmp = next[idx - 1];
        next[idx - 1] = next[idx];
        next[idx] = tmp;
        setItems(next);
    };
    const moveDown = (id) => {
        const idx = items.findIndex((x) => x.id === id);
        if (idx < 0 || idx >= items.length - 1)
            return;
        const next = [...items];
        const tmp = next[idx + 1];
        next[idx + 1] = next[idx];
        next[idx] = tmp;
        setItems(next);
    };
    const playSelected = () => {
        const ids = Array.from(selected);
        if (ids.length === 0)
            return;
        onPlaySelected?.(ids);
        // stub: you can deep-link to Spotify here later
        alert(`▶️ Play Selected: ${ids.join(", ")}`);
    };
    return (_jsxs("div", { className: "min-h-screen w-full text-white", style: {
            background: "radial-gradient(circle at 50% 18%, rgba(60,70,140,0.55), rgba(15,15,40,1) 70%)",
        }, children: [_jsxs("div", { className: "w-full max-w-[1100px] mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("button", { onClick: onBack, className: "text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition", children: "\u2B05\uFE0F Back" }), _jsx("h1", { className: "text-xl font-semibold text-cyan-300", children: "Saved Journeys" })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("div", { className: "bg-white/10 border border-white/10 rounded-full text-[11px] overflow-hidden", children: [_jsx("button", { onClick: () => setSortMode("overall"), className: `px-3 py-1.5 transition ${sortMode === "overall" ? "bg-cyan-600" : "hover:bg-white/10"}`, children: "Overall" }), _jsx("button", { onClick: () => setSortMode("emotion"), className: `px-3 py-1.5 transition ${sortMode === "emotion" ? "bg-pink-600" : "hover:bg-white/10"}`, children: "Emotion" })] }), _jsxs("div", { className: "bg-white/10 border border-white/10 rounded-full text-[11px] overflow-hidden", children: [_jsx("button", { onClick: () => setViewMode("tiles"), className: `px-3 py-1.5 transition ${viewMode === "tiles" ? "bg-white/20" : "hover:bg-white/10"}`, children: "\uD83D\uDD33 Tiles" }), _jsx("button", { onClick: () => setViewMode("list"), className: `px-3 py-1.5 transition ${viewMode === "list" ? "bg-white/20" : "hover:bg-white/10"}`, children: "\uD83D\uDCCB List" })] }), _jsxs("button", { onClick: playSelected, disabled: selected.size === 0, className: `text-xs px-3 py-1.5 rounded-full transition border border-white/10 ${selected.size === 0
                                    ? "bg-cyan-900 text-neutral-400 cursor-default"
                                    : "bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_12px_rgba(34,211,238,0.55)]"}`, children: ["\u25B6\uFE0F Play Selected (", selected.size, ")"] })] })] }), _jsx("div", { className: "w-full max-w-[1100px] mx-auto px-5 pb-12", children: sortMode === "emotion" ? (Object.entries(grouped).map(([group, arr]) => (_jsxs("div", { className: "mb-6", children: [_jsx("p", { className: "text-sm text-neutral-300 mb-2", children: group }), viewMode === "tiles" ? (_jsx(TileGrid, { items: arr, selected: selected, onToggle: toggleSelect, onUp: moveUp, onDown: moveDown })) : (_jsx(ListView, { items: arr, selected: selected, onToggle: toggleSelect, onUp: moveUp, onDown: moveDown }))] }, group)))) : viewMode === "tiles" ? (_jsx(TileGrid, { items: sorted, selected: selected, onToggle: toggleSelect, onUp: moveUp, onDown: moveDown })) : (_jsx(ListView, { items: sorted, selected: selected, onToggle: toggleSelect, onUp: moveUp, onDown: moveDown })) }), _jsx("div", { className: "w-full max-w-[1100px] mx-auto px-5 pb-10", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsx("p", { className: "text-[11px] text-neutral-400", children: "Tip: Select multiple journeys to replay a sequence that fits your mood." }), _jsx("button", { onClick: onHome, className: "text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition", children: "\uD83C\uDF0A DeepWavz Home" })] }) })] }));
}
/* ---------- Subviews ---------- */
function TileGrid({ items, selected, onToggle, onUp, onDown, }) {
    return (_jsx("div", { className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-4", children: items.map((j) => (_jsx(TileCard, { j: j, selected: selected.has(j.id), onToggle: () => onToggle(j.id), onUp: () => onUp(j.id), onDown: () => onDown(j.id) }, j.id))) }));
}
function ListView({ items, selected, onToggle, onUp, onDown, }) {
    return (_jsx("div", { className: "divide-y divide-white/10 rounded-2xl overflow-hidden border border-white/10 bg-black/30", children: items.map((j) => (_jsx(RowItem, { j: j, selected: selected.has(j.id), onToggle: () => onToggle(j.id), onUp: () => onUp(j.id), onDown: () => onDown(j.id) }, j.id))) }));
}
/* ---------- Cards / Rows ---------- */
function TileCard({ j, selected, onToggle, onUp, onDown, }) {
    const grad = gradientFor(j);
    const date = new Date(j.dateISO).toLocaleString();
    return (_jsx("div", { className: `relative rounded-2xl p-[3px] bg-gradient-to-r ${grad} shadow-[0_0_28px_rgba(255,255,255,0.08)]`, children: _jsx("div", { className: "rounded-2xl bg-black/80 border border-white/10 p-4 h-full", children: _jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { className: "flex-1", children: [_jsx("div", { className: "text-[11px] text-neutral-400", children: date }), _jsxs("div", { className: "text-[15px] font-semibold mt-[2px]", children: [j.startMood, " \u2192 ", _jsx("span", { className: "text-pink-300", children: j.endMood })] }), _jsxs("div", { className: "text-[12px] text-neutral-300 mt-1", children: [j.activity, " \u2022 ", j.environment, " \u2022 ", _jsxs("span", { className: "text-cyan-300", children: [j.score, "/10"] })] }), _jsxs("div", { className: "text-[12px] text-neutral-400 mt-2 line-clamp-2", children: ["\u201C", j.comment, "\u201D"] })] }), _jsxs("div", { className: "flex flex-col items-end gap-2", children: [_jsx("button", { onClick: onToggle, className: `px-2 py-1 rounded-full text-[11px] border transition ${selected
                                    ? "bg-cyan-600 border-white/20 shadow-[0_0_12px_rgba(34,211,238,0.55)]"
                                    : "bg-white/10 hover:bg-white/15 border-white/10"}`, title: "Select for replay", children: selected ? "✨ Selected" : "Select" }), _jsxs("div", { className: "flex gap-1", children: [_jsx("button", { onClick: onUp, className: "px-2 py-1 rounded-full text-[11px] bg-white/10 hover:bg-white/15 border border-white/10", title: "Move up", children: "\u25B2" }), _jsx("button", { onClick: onDown, className: "px-2 py-1 rounded-full text-[11px] bg-white/10 hover:bg-white/15 border border-white/10", title: "Move down", children: "\u25BC" })] })] })] }) }) }));
}
function RowItem({ j, selected, onToggle, onUp, onDown, }) {
    const date = new Date(j.dateISO).toLocaleString();
    return (_jsxs("div", { className: "flex items-center justify-between gap-3 px-4 py-3", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "text-[11px] text-neutral-400", children: date }), _jsxs("div", { className: "text-[14px] font-semibold", children: [j.startMood, " \u2192 ", _jsx("span", { className: "text-pink-300", children: j.endMood }), " ", _jsxs("span", { className: "text-[12px] text-neutral-400", children: ["\u2022 ", j.activity, " \u2022 ", j.environment] })] }), _jsxs("div", { className: "text-[12px] text-neutral-400 mt-[2px] line-clamp-1", children: ["\u201C", j.comment, "\u201D"] })] }), _jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [_jsxs("span", { className: "text-cyan-300 text-sm font-semibold", children: [j.score, "/10"] }), _jsx("button", { onClick: onToggle, className: `px-2 py-1 rounded-full text-[11px] border transition ${selected
                            ? "bg-cyan-600 border-white/20 shadow-[0_0_12px_rgba(34,211,238,0.55)]"
                            : "bg-white/10 hover:bg-white/15 border-white/10"}`, children: selected ? "✨" : "Select" }), _jsx("button", { onClick: onUp, className: "px-2 py-1 rounded-full text-[11px] bg-white/10 hover:bg-white/15 border border-white/10", title: "Move up", children: "\u25B2" }), _jsx("button", { onClick: onDown, className: "px-2 py-1 rounded-full text-[11px] bg-white/10 hover:bg-white/15 border border-white/10", title: "Move down", children: "\u25BC" })] })] }));
}
