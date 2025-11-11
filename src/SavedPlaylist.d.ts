interface SavedPlaylistProps {
    onBack?: () => void;
    onHome?: () => void;
    onPlaySelected?: (ids: string[]) => void;
}
export default function SavedPlaylist({ onBack, onHome, onPlaySelected, }: SavedPlaylistProps): import("react/jsx-runtime").JSX.Element;
export {};
