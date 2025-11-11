import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const moods = [
    { name: "Storm Surge", colorOuter: "#c0392b", colorInner: "#e74c3c" }, // deep red → orange-red
    { name: "Hurricane Warning", colorOuter: "#f1c40f", colorInner: "#f39c12" }, // yellow-gold
    { name: "Echoes of Blue", colorOuter: "#2980b9", colorInner: "#5dade2" }, // blue-gray
    { name: "Still Waters", colorOuter: "#4ab9c9", colorInner: "#a4dcf0" }, // calm aqua → blue-gray
    { name: "Heart in Stereo", colorOuter: "#e84393", colorInner: "#fd79a8" }, // magenta-rose
    { name: "Imagine Island", colorOuter: "#9b59b6", colorInner: "#af7ac5" }, // lavender-coral
    { name: "In the Zone", colorOuter: "#6c5ce7", colorInner: "#a29bfe" }, // indigo-violet
    { name: "Full Sail", colorOuter: "#00a86b", colorInner: "#00e68a" }, // green gradient — go energy
];
export default function HarborWheelDiagTest() {
    return (_jsx("div", { className: "relative w-full h-full flex flex-wrap justify-center items-center gap-4 p-4", children: moods.map((mood, i) => (_jsxs("div", { className: "flex flex-col items-center justify-center text-sm font-semibold text-white", children: [_jsx("div", { style: {
                        width: "90px",
                        height: "90px",
                        borderRadius: "50%",
                        background: `radial-gradient(circle, ${mood.colorInner} 40%, ${mood.colorOuter})`,
                        boxShadow: `0 0 12px ${mood.colorOuter}`,
                    } }), _jsx("p", { className: "mt-2", children: mood.name })] }, i))) }));
}
