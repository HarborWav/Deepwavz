type Intensity = "inner" | "outer";
type OnSelect = (mood: string, intensity: Intensity) => void;
export default function HarborWheel_CaptainsHelm({ onSelect, }: {
    onSelect?: OnSelect;
}): import("react/jsx-runtime").JSX.Element;
export {};
