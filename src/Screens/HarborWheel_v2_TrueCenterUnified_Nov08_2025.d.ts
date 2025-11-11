type MoodKey = "Storm Surge" | "Hurricane Warning" | "Echoes of Blue" | "Still Waters" | "Heart in Stereo" | "Imagine Island" | "In the Zone" | "Full Sail";
export type HarborCommit = {
    current: MoodKey | null;
    desired: MoodKey | null;
    currentIntensity: 1 | 2 | null;
    desiredIntensity: 1 | 2 | null;
};
export default function HarborWheel_v2_TrueCenterUnified_Nov08_2025({ onCommit, }: {
    onCommit?: (commit: HarborCommit) => void;
}): import("react/jsx-runtime").JSX.Element;
export {};
