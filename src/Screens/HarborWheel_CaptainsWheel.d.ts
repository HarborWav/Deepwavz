type Props = {
    currentMood?: string;
    onSelect?: (mood: string, intensity: "inner" | "outer") => void;
};
export default function HarborWheelCaptainsWheel({ currentMood, onSelect, }: Props): import("react/jsx-runtime").JSX.Element;
export {};
