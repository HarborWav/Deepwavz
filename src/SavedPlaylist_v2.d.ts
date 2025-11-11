interface SavedPlaylistProps {
    onBack?: () => void;
    onHome?: () => void;
    onPlaySelected?: (ids: number[]) => void;
}
export default function SavedPlaylist_v2({ onBack, onHome, onPlaySelected, }: SavedPlaylistProps): import("react/jsx-runtime").JSX.Element;
export {};
