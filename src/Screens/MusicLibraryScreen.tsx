// 🌊 DeepWavz — MusicLibraryScreen_v21F_CargoHold_DockSectionsAndRestore_Nov16_2025.tsx
// -----------------------------------------------------------------------------
// ✅ Derived from v12E_CargoHold_ArtistDockLayout_Nov16_2025
// ✅ Cargo Hold – Music Library header preserved
// ✅ Artist Dry Dock section at bottom preserved
// ✅ NEW: Live tracks separated from Dry Docked tracks (bottom section)
// ✅ NEW: Dry-docked artists + tracks share same brown-plum dock color
// ✅ NEW: Long-press (3s) on docked artist/track opens RESTORE confirmation
// ✅ Long-press (3s) on non-docked artist/track opens DOCK confirmation
// 🔐 Huber Protocol — Non-destructive additive upgrade (full-file delivery)
// -----------------------------------------------------------------------------

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { buildPlaylist_local_HarborEngine }
  from "@/Foundations/playlistBuilder_local_HarborEngine";//  // ─────────────────────────────────────────────────────────────────────────────
 // Types & constants
 // ─────────────────────────────────────────────────────────────────────────────
 type Track = {
   id?: string;
   title: string;
   artist: string;
   album?: string;

   // legacy local-library fields
   genre: string;
   year?: number;
   duration?: number;
   filePath?: string;
   mood?: string;
   energy?: number;
   valence?: number;

   // future server-enhanced fields (optional for compatibility)
   primaryGenre?: string;
   emotionKey?: string;
   emotionIntensity?: string;
   artistRing?: number;
   textureClass?: string;
   popularity?: number;
   durationMs?: number;
     spotifyUri?: string;
   originalArtistRing?: number;
 };

type SortMode =
  | "genre"
  | "decade"
  | "mostPlayed"
  | "topRated"
  | "ring"
  | "emotion"
  | "dryDocked";

 const STORAGE_KEY = "dw_library_userSelections";
 const HANDOFF_KEY = "dw_current_selection";
 const DRYDOCK_KEY = "dw_drydocked";
 const ARTIST_DRYDOCK_KEY = "dw_artist_drydock";
 const PLAYCOUNT_KEY = "dw_playcounts";
 const RATINGS_KEY = "dw_ratings";

 // -----------------------------------------------------------------------------
 // 🧊 Seasonal + Non-Musical Exclusion Logic
 // -----------------------------------------------------------------------------
const SEASONAL_HIDDEN = [
  // 🎄 Seasonal / Holiday
  "christmas",
  "holiday",
  "halloween",
  "easter",
  "valentine",
  "xmas",
  "winter",
  "snow",
  "noel",
  "yuletide",

  // 🗣️ Non-musical / Spoken
  "books & spoken",
  "spoken",
  "audiobook",
  "podcast",
  "news",
];

const GENRE_MAP: Record<string, string> = {
  "alt. rock": "Rock",
  "alternative & punk": "Rock",
  alternative: "Rock",
  "boogie rock": "Rock",
  grunge: "Rock",
  "hard rock": "Rock",
  "southern rock": "Rock",
  rock: "Rock",
  "classic rock": "Classic Rock",
  pop: "Pop / Electronic",
  "pop / electronic": "Pop / Electronic",
  electronic: "Pop / Electronic",
  edm: "Pop / Electronic",
  dance: "Pop / Electronic",
  synthpop: "Pop / Electronic",
  "easy listening": "Easy Listening",
  "new age": "New Age",
  classical: "Classical / Score",
  soundtrack: "Classical / Score",
  score: "Classical / Score",
  "hip hop": "Hip Hop / R&B",
  "hip-hop": "Hip Hop / R&B",
  hiphop: "Hip Hop / R&B",
  rap: "Hip Hop / R&B",
  "r&b": "Hip Hop / R&B",
  rnb: "Hip Hop / R&B",
  country: "Folk / Country",
  folk: "Folk / Country",
  acoustic: "Folk / Country",
  jazz: "Jazz / Blues",
  blues: "Jazz / Blues",
  metal: "Metal",
  reggae: "World / Reggae",
  "nhac anh": "World / Reggae",
  "books & spoken": "Other",
  spoken: "Other",
  audiobook: "Other",
  podcast: "Other",
  news: "Other",
  holiday: "Other",
  genre: "Other",
  unknown: "Other",
  other: "Other",
};

function normalizeGenre(raw?: string): string {
  const key = (raw || "Other").trim().toLowerCase();
  return GENRE_MAP[key] || (raw ? capitalizeFirst(raw) : "Other");
}

function resolveGenre(t: Track): string {
  return normalizeGenre(t.primaryGenre || t.genre || "Other");
}

function capitalizeFirst(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function trackKey(t: Track): string {
  return (
    t.id ||
    t.filePath ||
    `${t.title || "?"}__${t.artist || "?"}__${t.album || "?"}`
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export default function MusicLibraryScreen() {
  const navigate = useNavigate();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [includeSeasonal, setIncludeSeasonal] = useState(false);

  // 🔒 Hard Overrides — UI state only for now
  const [childrenOnly, setChildrenOnly] = useState(false);
  const [cleanOnly, setCleanOnly] = useState(false);
  const [instrumentalMode, setInstrumentalMode] = useState<
    "allowed" | "only" | "exclude"
  >("allowed");

 const [sel, setSel] = useState<{
  genres: string[];
  artists: string[];
  decades: string[];
  tracks: string[];
  emotions: string[];
}>(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      genres: saved.genres || [],
      artists: saved.artists || [],
      decades: saved.decades || [],
      tracks: saved.tracks || [],
      emotions: saved.emotions || [], // 🔵 ADD
    };
  } catch {
    return {
      genres: [],
      artists: [],
      decades: [],
      tracks: [],
      emotions: [], // 🔵 ADD
    };
  }
});

  const [mode, setMode] = useState<SortMode>("ring");
const [playCounts, setPlayCounts] = useState<Record<string, number>>({});
const [ratings, setRatings] = useState<Record<string, number>>({});
const [dryDocked, setDryDocked] = useState<Set<string>>(new Set());
const [artistDryDocked, setArtistDryDocked] = useState<Set<string>>(
  new Set()
);

// 🔵 NEW: controls which filter bar is visible
const [activeContextSelector, setActiveContextSelector] = useState<
  "genre" | "emotion" | "decade" | null
>(null);

// Artist dry-dock confirmation targets
  const [artistConfirming, setArtistConfirming] = useState<string | null>(null);
  const [restoreArtistConfirming, setRestoreArtistConfirming] = useState<
    string | null
  >(null);

  // Track dry-dock confirmation targets
  const [confirming, setConfirming] = useState<Track | null>(null);
  const [restoreTrackConfirming, setRestoreTrackConfirming] =
    useState<Track | null>(null);

// ─────────────────────────────────────────────────────────────────────────────
// Load library & local data (API ONLY — DW Lite FIX)
// ─────────────────────────────────────────────────────────────────────────────
useEffect(() => {
  (async () => {
    try {
      // 🌊 FIX — ensure iPhone (ngrok) hits backend correctly
      const API_BASE =
        window.location.hostname.includes("ngrok")
          ? "https://amada-unrecipient-crammingly.ngrok-free.dev"
          : "";

      const url = `${API_BASE}/api/music-library`;

      console.log("🌐 Fetching library from:", url);

      const resServer = await fetch(url, { cache: "no-store" }); // ← only change

      if (!resServer.ok) {
        throw new Error(`API failed: ${resServer.status}`);
      }

      const data = await resServer.json();

      console.log("📦 Loaded API library:", data.length);

      const norm = (data || []).map(
        (t) =>
          ({
            id: t.id,
            title: t.title ?? "Unknown Title",
            artist: t.artist ?? "Unknown Artist",
            album: t.album ?? "Unknown Album",
            genre: resolveGenre(t),
            duration: t.duration ?? t.durationMs ?? 0,
            year:
              t.year ??
              (t.release_date
                ? parseInt(t.release_date.slice(0, 4))
                : undefined) ??
              0,
            filePath: t.path ?? t.filePath,

            mood: t.mood,
            energy: t.energy,
            valence: t.valence,

            primaryGenre: t.primaryGenre,
            emotionKey: t.emotionKey,
            emotionIntensity: t.emotionIntensity,
            textureClass: t.textureClass,
            originalArtistRing: t.artistRing,
            artistRing: t.artistRing,
            popularity: t.popularity,
            durationMs: t.durationMs,
            spotifyUri: t.spotifyUri,
          } as Track)
      );

      // 🔵 APPLY ARTIST RING OVERRIDES
      let merged = norm;
      try {
        const overrides = JSON.parse(
          localStorage.getItem("DW_ARTIST_RING_OVERRIDE") || "{}"
        );

        merged = norm.map((t) => {
          const key = (t.artist || "").toLowerCase();
          const override = overrides[key];

          return {
            ...t,
            artistRing:
              override !== undefined && override !== null
                ? override
                : t.artistRing,
          };
        });
      } catch {}

      setTracks(merged);

    } catch (e) {
      console.error("❌ Failed to load API library", e);
      setTracks([]);
    } finally {
      setLoading(false);
    }

    try {
      setPlayCounts(JSON.parse(localStorage.getItem(PLAYCOUNT_KEY) || "{}"));
      setRatings(JSON.parse(localStorage.getItem(RATINGS_KEY) || "{}"));

      const dd = JSON.parse(localStorage.getItem(DRYDOCK_KEY) || "[]");
      setDryDocked(new Set(Array.isArray(dd) ? dd : []));

      const ad = JSON.parse(localStorage.getItem(ARTIST_DRYDOCK_KEY) || "[]");
      setArtistDryDocked(
        new Set(
          Array.isArray(ad)
            ? ad.map((name: string) => name.toLowerCase())
            : []
        )
      );
    } catch {}
  })();
}, []);
const seasonalFiltered = useMemo(() => {
  let filtered = tracks;

  // ✅ Seasonal Only
  if (includeSeasonal) {
    filtered = filtered.filter((t) => {
      const g = resolveGenre(t);
      const text = `${g || ""} ${t.title || ""} ${t.album || ""}`.toLowerCase();

      return (
        SEASONAL_HIDDEN.some((kw) => text.includes(kw)) ||
        g.toLowerCase().includes("seasonal") ||
        g.toLowerCase().includes("holiday") ||
        g.toLowerCase().includes("christmas")
      );
    });
  } else {
    // Default → hide seasonal/spoken content
    filtered = filtered.filter((t) => {
      const g = resolveGenre(t);
      const text = `${g || ""} ${t.title || ""} ${t.album || ""}`.toLowerCase();

      return !SEASONAL_HIDDEN.some((kw) => text.includes(kw));
    });
  }

    // 👶 Children's Only
  if (childrenOnly) {
    filtered = filtered.filter(
      (t) => (t as any).childrenContent === true
    );
  }

  // 🧼 Clean Only
  if (cleanOnly) {
filtered = filtered.filter(
  (t) => (t as any).kidsSafe === true
);
  }

  // 🎼 Instrumental filters
  if (instrumentalMode === "only") {
    filtered = filtered.filter(
      (t) =>
        String((t as any).textureClass || "").toLowerCase() === "ambient" ||
        String((t as any).textureClass || "").toLowerCase() === "instrumental"
    );
  }

  if (instrumentalMode === "exclude") {
    filtered = filtered.filter(
      (t) =>
        String((t as any).textureClass || "").toLowerCase() !== "ambient" &&
        String((t as any).textureClass || "").toLowerCase() !== "instrumental"
    );
  }

  return filtered;
}, [
  tracks,
  includeSeasonal,
  childrenOnly,
  cleanOnly,
  instrumentalMode,
]);
const allGenres = useMemo(() => {
  const s = new Set<string>();
  seasonalFiltered.forEach((t) => s.add(resolveGenre(t) || "Other"));
  return Array.from(s).sort();
}, [seasonalFiltered]);

const decadeLabel = (y?: number) =>
  y && y > 1900 ? Math.floor(y / 10) * 10 + "s" : "";

const allDecades = useMemo(() => {
  const s = new Set<string>();
  seasonalFiltered.forEach((t) => {
    const d = decadeLabel(t.year);
    if (d) s.add(d);
  });
  return Array.from(s).sort();
}, [seasonalFiltered]);

const libraryFiltered = useMemo(() => {

  // 🔵 NORMALIZER — handles spaces, underscores, F1/F2
  const normalizeEmotion = (val?: string) =>
    (val || "")
      .split(".")[0]
      .replace(/\s+/g, "")
      .replace(/_/g, "")
      .toLowerCase();

  const selected = (sel.emotions || []).map(normalizeEmotion);

  return seasonalFiltered.filter((t) => {
    const g = resolveGenre(t);
    const gOK = sel.genres.length === 0 || sel.genres.includes(g);

    const dLbl = decadeLabel(t.year);
    const dOK = sel.decades.length === 0 || sel.decades.includes(dLbl);

    const eOK =
      mode !== "emotion" ||
      selected.length === 0 ||
      selected.includes(normalizeEmotion(t.emotionKey));

    return gOK && dOK && eOK;
  });
}, [seasonalFiltered, sel.genres, sel.decades, sel.emotions, mode]);

const artistCounts = useMemo(() => {
  const map: Record<string, number> = {};

  // 🔵 NORMALIZE emotion (same logic used elsewhere)
  const normalizeEmotion = (val?: string) =>
    (val || "")
      .split(".")[0]
      .replace(/\s+/g, "")
      .replace(/_/g, "")
      .toLowerCase();

  const selected = (sel.emotions || []).map(normalizeEmotion);

  // 🔵 IMPORTANT: derive artists from emotion-filtered tracks ONLY
  const baseForArtists = libraryFiltered.filter((t) => {
    if (selected.length === 0) return true;
    return selected.includes(normalizeEmotion(t.emotionKey));
  });

  baseForArtists.forEach(
    (t) => (map[t.artist] = (map[t.artist] || 0) + 1)
  );

  return map;
}, [libraryFiltered, sel.emotions]);

const artistList = useMemo(() => {
  const list = Object.keys(artistCounts);

  const getArtistRing = (artist: string) => {
    const rings = tracks
      .filter((t) => t.artist === artist)
      .map((t) => t.artistRing ?? 5);
    return Math.min(...rings);
  };

  if (mode === "ring") {
    return list.sort((a, b) => {
      const aRing = getArtistRing(a);
      const bRing = getArtistRing(b);

      if (aRing !== bRing) return aRing - bRing;
      return a.localeCompare(b);
    });
  }

  if (mode === "topRated") {
    return list.sort((a, b) => {
      const aRing = Math.min(
        ...tracks
          .filter((t) => t.artist === a)
          .map((t) => t.originalArtistRing ?? 5)
      );

      const bRing = Math.min(
        ...tracks
          .filter((t) => t.artist === b)
          .map((t) => t.originalArtistRing ?? 5)
      );

      if (aRing !== bRing) return aRing - bRing;
      return a.localeCompare(b);
    });
  }

  return list.sort((a, b) => a.localeCompare(b));
}, [artistCounts, mode, tracks]);

// Split artists into active vs. dry-docked
const activeArtistList = useMemo(
  () =>
    artistList.filter(
      (a) => !artistDryDocked.has(a.toLowerCase())
    ),
  [artistList, artistDryDocked]
);

const dockedArtistList = useMemo(
  () =>
    artistList.filter(
      (a) => artistDryDocked.has(a.toLowerCase())
    ),
  [artistList, artistDryDocked]
);

// ─────────────────────────────────────────────────────────────
// VISIBLE TRACKS (Fully Patched – excludes docked artists + tracks)
// ─────────────────────────────────────────────────────────────
const visibleTracks = useMemo(() => {
  const aOK = (t: Track) =>
    sel.artists.length === 0 || sel.artists.includes(t.artist);

  // 🔵 SAME NORMALIZATION LOGIC AS PREVIOUS BLOCK
  const normalizeEmotion = (val?: string) =>
    (val || "")
      .split(".")[0]
      .replace(/\s+/g, "")
      .replace(/_/g, "")
      .toLowerCase();

  const selected = (sel.emotions || []).map(normalizeEmotion);

  const eOK = (t: Track) =>
    selected.length === 0 ||
    selected.includes(normalizeEmotion(t.emotionKey));

  const base = libraryFiltered.filter(aOK).filter(eOK);

  const isDocked = (t: Track) =>
    dryDocked.has(trackKey(t)) ||
    artistDryDocked.has((t.artist || "").toLowerCase());

  // Dry Dock mode → show ONLY docked items
  if (mode === "dryDocked") {
    return base.filter(isDocked);
  }

  let working = [...base];

  // Sort Modes
  if (mode === "ring") {
    working.sort(
      (a, b) =>
        (a.artistRing ?? 5) -
        (b.artistRing ?? 5)
    );
  } else if (mode === "mostPlayed") {
    working.sort(
      (a, b) =>
        (playCounts[trackKey(b)] || 0) -
        (playCounts[trackKey(a)] || 0)
    );
  } else if (mode === "topRated") {
    working.sort(
      (a, b) =>
        (ratings[trackKey(b)] || 0) -
        (ratings[trackKey(a)] || 0)
    );
  }

  // FINAL: Exclude all docked tracks + all docked artists
  return working.filter((t) => !isDocked(t));
}, [
  libraryFiltered,
  sel.artists,
  sel.emotions,
  mode,
  playCounts,
  ratings,
  dryDocked,
  artistDryDocked,
]);

// Separate bottom section for dry-docked tracks
const dockedTracks = useMemo(() => {
  const aOK = (t: Track) =>
    sel.artists.length === 0 || sel.artists.includes(t.artist);
  const base = libraryFiltered.filter(aOK);
  return base.filter(
    (t) =>
      dryDocked.has(trackKey(t)) ||
      artistDryDocked.has((t.artist || "").toLowerCase())
  );
}, [libraryFiltered, sel.artists, dryDocked, artistDryDocked]);

// ─────────────────────────────────────────────────────────────────────────────
// Interaction helpers
// ─────────────────────────────────────────────────────────────────────────────
function persistSelections(nextSel = sel) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSel));
  localStorage.setItem(HANDOFF_KEY, JSON.stringify(nextSel));
}

function toggleSel(type: keyof typeof sel, val: string) {
  setSel((p) => {
    const set = new Set(p[type]);
    set.has(val) ? set.delete(val) : set.add(val);
    const next = { ...p, [type]: Array.from(set) };
    persistSelections(next);
    return next;
  });
}

function clearAll() {
  const cleared = { genres: [], artists: [], decades: [], tracks: [], emotions: [] };
  setSel(cleared);
  persistSelections(cleared);
}
function selectAllGenres() {
  const next = { ...sel, genres: allGenres };
  setSel(next);
  persistSelections(next);
}

function dryDock(t: Track) {
  const key = trackKey(t);
  const next = new Set(dryDocked);
  next.add(key);
  setDryDocked(next);
  localStorage.setItem(DRYDOCK_KEY, JSON.stringify(Array.from(next)));

  // 🌊 persist to server
  const existing = JSON.parse(
    localStorage.getItem("DW_ARTIST_RING_OVERRIDE") || "{}"
  );

  fetch("/api/overrides", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      artistRings: existing,
      dryDockTracks: Array.from(next),
      dryDockArtists: Array.from(artistDryDocked || []),
    }),
  }).catch((err) =>
    console.warn("Override sync failed (track dock)", err)
  );
}

function restoreDock(t: Track) {
  const key = trackKey(t);
  const next = new Set(dryDocked);
  next.delete(key);
  setDryDocked(next);
  localStorage.setItem(DRYDOCK_KEY, JSON.stringify(Array.from(next)));

  // 🌊 persist to server
  const existing = JSON.parse(
    localStorage.getItem("DW_ARTIST_RING_OVERRIDE") || "{}"
  );

  fetch("/api/overrides", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      artistRings: existing,
      dryDockTracks: Array.from(next),
      dryDockArtists: Array.from(artistDryDocked || []),
    }),
  }).catch((err) =>
    console.warn("Override sync failed (track restore)", err)
  );
}

// Track-level dock helper
const isTrackDocked = (t: Track) => {
  const key = trackKey(t);
  const artistKey = (t.artist || "").toLowerCase();
  return dryDocked.has(key) || artistDryDocked.has(artistKey);
};

// Artist-level Dry Dock toggle
function toggleArtistDryDock(artist: string) {
  setArtistDryDocked((prev) => {
    const next = new Set(prev);
    const key = (artist || "").toLowerCase();

    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }

    const arr = Array.from(next);

    localStorage.setItem(
      ARTIST_DRYDOCK_KEY,
      JSON.stringify(arr)
    );

    // 🌊 persist to server
    const existing = JSON.parse(
      localStorage.getItem("DW_ARTIST_RING_OVERRIDE") || "{}"
    );

    const currentTracks = JSON.parse(
      localStorage.getItem(DRYDOCK_KEY) || "[]"
    );

    fetch("/api/overrides", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        artistRings: existing,
        dryDockTracks: currentTracks,
        dryDockArtists: arr,
      }),
    }).catch((err) =>
      console.warn("Override sync failed (artist dry dock)", err)
    );

    return next;
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Artist click / dry-dock behavior
// ─────────────────────────────────────────────────────────────────────────────
  // Artist long-press + triple-click refs
  const artistPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const artistClickCountRef = useRef<number>(0);
  const artistClickTimerRef = useRef<NodeJS.Timeout | null>(null);

  // ✅ NEW — ring assignment popup state
  const [artistRingAssigning, setArtistRingAssigning] = useState<string | null>(null);

  // ✅ NEW — assign artist ring to all tracks for that artist
function assignArtistRing(artist: string, ring: number) {
  setTracks(prev =>
    prev.map(t =>
      t.artist === artist
        ? { ...t, artistRing: ring }
        : t
    )
  );

  try {
    const existing = JSON.parse(
      localStorage.getItem("DW_ARTIST_RING_OVERRIDE") || "{}"
    );

    existing[(artist || "").toLowerCase()] = ring;

    localStorage.setItem(
      "DW_ARTIST_RING_OVERRIDE",
      JSON.stringify(existing)
    );

    // 🌊 NEW — persist to server (FIXED)
    const currentTracks = JSON.parse(
      localStorage.getItem(DRYDOCK_KEY) || "[]"
    );

    const currentArtists = JSON.parse(
      localStorage.getItem(ARTIST_DRYDOCK_KEY) || "[]"
    );

    fetch("/api/overrides", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        artistRings: existing,
        dryDockTracks: currentTracks,
        dryDockArtists: currentArtists,
      }),
    }).catch((err) =>
      console.warn("Override sync failed (ring)", err)
    );

  } catch (err) {
    console.warn("Artist ring persistence failed", err);
  }
}

function onArtistMouseDown(artist: string, isDocked: boolean) {
  if (artistPressTimerRef.current)
    clearTimeout(artistPressTimerRef.current);
  artistPressTimerRef.current = setTimeout(() => {
    if (isDocked) {
      setRestoreArtistConfirming(artist);
    } else {
      setArtistConfirming(artist);
    }
  }, 3000); // 3-second press for dock/restore
}

function onArtistMouseUp() {
  if (artistPressTimerRef.current)
    clearTimeout(artistPressTimerRef.current);
}

function onArtistClick(artist: string) {
  artistClickCountRef.current += 1;
  if (artistClickTimerRef.current)
    clearTimeout(artistClickTimerRef.current);

  artistClickTimerRef.current = setTimeout(() => {
    if (artistClickCountRef.current >= 3) {
      setArtistConfirming(artist);
    }
    artistClickCountRef.current = 0;
  }, 1000);
}

function handleArtistClick(
  artist: string,
  event: React.MouseEvent<HTMLButtonElement>
) {
  // Alt / Ctrl / Meta click → quick dock / undock artist
  if (event.altKey || event.metaKey || event.ctrlKey) {
    toggleArtistDryDock(artist);
    return;
  }

  // ✅ Shift-click → open ring assignment popup
  if (event.shiftKey) {
    setArtistRingAssigning(artist);
    return;
  }

  // Normal click → select artist
  toggleSel("artists", artist);
}

// ─────────────────────────────────────────────────────────────────────────────
// Long press + click logic for Dry Dock (tracks)
// ─────────────────────────────────────────────────────────────────────────────
   const pressTimerRef = useRef<NodeJS.Timeout | null>(null);
   const clickCountRef = useRef<number>(0);
   const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

   function onTileMouseDown(t: Track) {
     if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
     pressTimerRef.current = setTimeout(() => {
       if (isTrackDocked(t)) {
         setRestoreTrackConfirming(t);
       } else {
         setConfirming(t);
       }
     }, 3000); // 3-second press for dock/restore
   }

   function onTileMouseUp() {
     if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
   }

   function onTileClick(t: Track) {
     clickCountRef.current += 1;
     if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
     clickTimerRef.current = setTimeout(() => {
       if (clickCountRef.current >= 3) setConfirming(t);
       clickCountRef.current = 0;
     }, 1000);
   }

 // ─────────────────────────────────────────────────────────────────────────────
// Navigation actions
// ─────────────────────────────────────────────────────────────────────────────
const handleReturn = async () => {
  persistSelections();
  const j = JSON.parse(localStorage.getItem("dw_current_journey") || "null");

  if (j) {
    // 🔴 FIX — inject dry dock into journey (align with builder expectations)
    const journey = {
      ...j,
      selectedGenres: sel.genres,
      selectedArtists: sel.artists,
      selectedTracks: sel.tracks,
      dryDockArtists: Array.from(artistDryDocked),
      dryDockTracks: Array.from(dryDocked),

      // 🔒 Hard Overrides — carried on journey, enforced later by Mood Brain
      contentOverrides: {
        seasonalOnly: includeSeasonal,
        childrenOnly,
        cleanOnly,
        instrumentalMode,
      },

      tracks, // 🔵 pass live tracks (with artistRing overrides)
    };
    // 🌊 Build playlist using HarborEngine
    const p = await buildPlaylist_local_HarborEngine(journey);

    // 🧹 Normalize output (HarborEngine or legacy)
    const raw = Array.isArray(p?.playlist)
      ? p.playlist
      : Array.isArray(p)
      ? p
      : [];

    // 🚫 Apply dry-dock filters
    const filtered = raw.filter((tr: Track) => {
      const artistKey = (tr.artist || "").toLowerCase();
      return (
        !dryDocked.has(trackKey(tr)) &&
        !artistDryDocked.has(artistKey)
      );
    });

    // 💾 Save final playlist
    localStorage.setItem("dw_current_playlist", JSON.stringify(filtered));
  }

  navigate("/journey-setup");
};


const handleBuildToPlaylist = async () => {
  localStorage.removeItem("dw_current_selection");
  persistSelections();

  // Load journey (DeepwavzUI hydration output)
  const j =
    JSON.parse(localStorage.getItem("dw_current_journey") || "null") || {
      duration: 30,
    };

  // 🆕 Load Dry Dock (artist + track) for direct Cargo Hold → playlist builds
  const dockedArtists = Array.from(artistDryDocked);
  const dockedTracks = Array.from(dryDocked);

  // 🆕 Inject into journey object exactly like DeepwavzUI
  const journey = {
    ...j,
    selectedGenres: sel.genres,
    selectedArtists: sel.artists,
    selectedTracks: sel.tracks,
    dryDockArtists: dockedArtists,
    dryDockTracks: dockedTracks,

    // 🔒 Hard Overrides — carried on journey, enforced later by Mood Brain
    contentOverrides: {
      seasonalOnly: includeSeasonal,
      childrenOnly,
      cleanOnly,
      instrumentalMode,
    },

       tracks, // 🔵 pass live tracks (with artistRing overrides)
  };

  console.log("🔒 CONTENT OVERRIDES", journey.contentOverrides);

  let playlist: Track[] = [];
  // Manual track selection mode (chips)
  if (sel.tracks.length > 0) {
    const selected = visibleTracks.filter((t) =>
      sel.tracks.includes(t.title)
    );
    playlist = selected;
  } else {
    // 🆕 Build playlist with dry-dock-aware journey
 const p: any = await buildPlaylist_local_HarborEngine(journey);

playlist = Array.isArray(p)
  ? p
  : Array.isArray(p?.playlist)
  ? p.playlist
  : [];
  }

  // 🆕 Final safety filter (same logic used on Journey → PlaylistReview)
  const filtered = playlist.filter((t) => {
    const artistKey = (t.artist || "").toLowerCase();
    return (
      !dryDocked.has(trackKey(t)) &&
      !artistDryDocked.has(artistKey)
    );
  });

  // Persist for Playlist Review screen
  localStorage.setItem(
    "dw_current_playlist",
    JSON.stringify(filtered)
  );

  navigate("/playlist-review", {
    state: { selectedGenres: sel.genres },
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// UI Rendering
// ─────────────────────────────────────────────────────────────────────────────
return (
  <div className="h-[100dvh] overflow-y-auto overflow-x-hidden w-full bg-gradient-to-b from-[#050815] via-[#0a0f20] to-[#080c18] text-white">
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-32">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
        <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
          Cargo Hold – Music Library
        </h1>

        <div className="flex gap-2 sm:gap-3 mt-3 sm:mt-0">
          <button
            onClick={handleReturn}
            className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white text-sm sm:text-base font-semibold shadow-lg transition"
          >
            ⤺ Update/Return to DeepWavz
          </button>

          <button
            onClick={handleBuildToPlaylist}
            className="hidden"
          >
            🚀 Build with these selections
          </button>
        </div>
      </div>

    {/* Sort bar & utilities */}
<div className="flex flex-wrap items-center justify-between mb-4 gap-2">
  <p className="text-[11px] sm:text-xs text-cyan-300">
    🎧 Showing {visibleTracks.length} of {tracks.length} tracks{" "}
    {!includeSeasonal && "• seasonal/holiday content hidden"}
  </p>

  <div className="w-full overflow-x-auto scrollbar-thin scrollbar-thumb-white/20">
    <div className="flex gap-2 min-w-max items-center">
      {(
        [
          ["ring", "Artist Rings"],
          ["genre", "Genre"],
          ["emotion", "State"],
          ["dryDocked", "⚓ Dry Docked"],
        ] as [SortMode, string][]
      ).map(([val, label]) => (
        <button
          key={val}
          onClick={() => {
            setMode(val);

            if (val === "emotion") {
              setActiveContextSelector((prev) =>
                prev === "emotion" ? null : "emotion"
              );
            }

            if (val === "genre") {
              setActiveContextSelector((prev) =>
                prev === "genre" ? null : "genre"
              );
            }

            if (val === "decade") {
              setActiveContextSelector((prev) =>
                prev === "decade" ? null : "decade"
              );
            }
          }}
          className={`px-3 py-1.5 text-[11px] sm:text-xs rounded-full border transition ${
            mode === val
              ? "bg-cyan-700/40 border-cyan-400 text-cyan-200"
              : "bg-white/5 border-white/10 hover:bg-white/10"
          }`}
        >
          {label}
        </button>
      ))}

      <button
        onClick={selectAllGenres}
        className="px-3 py-1.5 text-[11px] sm:text-xs rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
      >
        Select All Genres
      </button>

      <button
        onClick={clearAll}
        className="px-3 py-1.5 text-[11px] sm:text-xs rounded-full bg-white/10 hover:bg-white/15 border border-white/10"
      >
        Clear
      </button>
    </div>

    <div className="flex flex-wrap items-center gap-4 mt-3 pt-2 border-t border-white/10">
      <span className="text-[11px] sm:text-xs text-amber-300 font-semibold">
        Playlist Overrides:
      </span>

      <label className="flex items-center gap-1 text-[11px] sm:text-xs text-neutral-300">
        <input
          type="checkbox"
          className="accent-cyan-400"
          checked={includeSeasonal}
          onChange={() => setIncludeSeasonal((p) => !p)}
        />
        Seasonal Only
      </label>

      <label className="flex items-center gap-1 text-[11px] sm:text-xs text-neutral-300">
        <input
          type="checkbox"
          className="accent-cyan-400"
          checked={childrenOnly}
          onChange={() => setChildrenOnly((p) => !p)}
        />
        Children&apos;s Only
      </label>

      <label className="flex items-center gap-1 text-[11px] sm:text-xs text-neutral-300">
        <input
          type="checkbox"
          className="accent-cyan-400"
          checked={cleanOnly}
          onChange={() => setCleanOnly((p) => !p)}
        />
        Clean Only
      </label>

      <span className="text-[11px] sm:text-xs text-violet-300">
        Instrumentals:
      </span>

      {(["allowed", "only", "exclude"] as const).map((val) => (
        <button
          key={val}
          type="button"
          onClick={() => setInstrumentalMode(val)}
          className={`px-2 py-1 rounded-full border text-[11px] sm:text-xs ${
            instrumentalMode === val
              ? "bg-violet-700/40 border-violet-300 text-violet-100"
              : "bg-white/5 border-white/10 text-neutral-300"
          }`}
        >
          {val === "allowed" ? "Allowed" : val === "only" ? "Only" : "Exclude"}
        </button>
      ))}
    </div>
  </div>
</div>

{/* Genres */}
{mode !== "dryDocked" && activeContextSelector === "genre" && (
  <>
    <h2 className="text-cyan-300 text-sm mb-2">Genres</h2>
    <div className="flex overflow-x-auto gap-2 pb-2 mb-6">
      {allGenres.map((g) => {
        const on = sel.genres.includes(g);
        return (
          <button
            key={g}
            onClick={() => toggleSel("genres", g)}
            className={`px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs min-w-max transition ${
              on
                ? "bg-cyan-700/40 border-cyan-400 text-cyan-200"
                : "bg-white/5 border-white/10 hover:bg-white/10"
            }`}
          >
            {g}
          </button>
        );
      })}
    </div>
  </>
)}

{/* Emotions */}
{mode !== "dryDocked" && activeContextSelector === "emotion" && (
  <>
    <h2 className="text-pink-300 text-sm mb-2">State</h2>
    <div className="flex overflow-x-auto gap-2 pb-2 mb-6">
      {[
        ["ChoppyWaters", "Release"],
        ["EchoesOfBlue", "Float"],
        ["LowTide", "Breathe"],
        ["StillWaters", "Calm"],
        ["HeartsInStereo", "Connect"],
        ["InspirationIsland", "Lift"],
        ["InTheZone", "Groove"],
        ["FullSail", "Soar"],
        ["StormSurge", "Rage"],
      ].map(([key, label]) => {
        const on = sel.emotions?.includes(key);
        return (
          <button
            key={key}
            onClick={() => toggleSel("emotions", key)}
            className={`px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs min-w-max transition ${
              on
                ? "bg-pink-700/40 border-pink-400 text-pink-200"
                : "bg-white/5 border-white/10 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  </>
)}

{/* Decades */}
{mode !== "dryDocked" && (mode === "decade" || activeContextSelector === "decade") && (
  <>
    <h2 className="text-amber-300 text-sm mb-2">Decades</h2>
    <div className="flex overflow-x-auto gap-2 pb-2 mb-6">
      {allDecades.map((d) => {
        const on = sel.decades.includes(d);
        return (
          <button
            key={d}
            onClick={() => toggleSel("decades", d)}
            className={`px-3 py-1.5 rounded-xl border text-[11px] sm:text-xs min-w-max transition ${
              on
                ? "bg-amber-600/40 border-amber-300 text-amber-200"
                : "bg-white/5 border-white/10 hover:bg-white/10"
            }`}
          >
            {d}
          </button>
        );
      })}
    </div>
  </>
)}

{/* Artists */}
<h2 className="text-violet-300 text-sm mb-2">
  Artists{" "}
  {mode === "dryDocked" && (
    <span className="text-white/50">(Dry Dock View)</span>
  )}
</h2>

{/* Active (non-dry-docked) artists */}
{mode === "ring" || mode === "emotion" ? (
  [0, 1, 2, 3, 4, 5].map((ring) => {
    const normalize = (val?: string) =>
      (val || "")
        .split(".")[0]
        .replace(/\s+/g, "")
        .replace(/_/g, "")
        .toLowerCase();

    const selected = (sel.emotions || []).map(normalize);

    const sourceTracks =
      mode === "emotion"
        ? libraryFiltered.filter((t) => {
            if (selected.length === 0) return true;
            return selected.includes(normalize(t.emotionKey));
          })
        : libraryFiltered;

    const ringArtists = activeArtistList.filter((a) => {
      const artistTracks = sourceTracks.filter((t) => t.artist === a);
      if (artistTracks.length === 0) return false;

      const artistRing = Math.min(
        ...artistTracks.map((t) => t.artistRing ?? 5)
      );

      return artistRing === ring;
    });

    ringArtists.sort((a, b) => a.localeCompare(b));
    if (ringArtists.length === 0) return null;

    const ringLabel = ring === 0 ? "Core" : `Ring ${ring}`;

    const ringStyle =
      ring === 0
        ? "border-[2px] border-cyan-400 bg-gradient-to-r from-cyan-900/70 to-cyan-700/40"
        : ring === 1
        ? "border-[2px] border-blue-400 bg-gradient-to-r from-blue-900/70 to-blue-700/40"
        : ring === 2
        ? "border-[2px] border-emerald-400 bg-gradient-to-r from-emerald-900/70 to-emerald-700/40"
        : ring === 3
        ? "border-[2px] border-yellow-400 bg-gradient-to-r from-yellow-900/70 to-yellow-700/40"
        : "border-[2px] border-orange-400 bg-gradient-to-r from-orange-900/70 to-orange-700/40";

    return (
      <div key={ring} className={`mb-4 rounded-xl ${ringStyle} p-3`}>
        <div className="text-[11px] sm:text-xs text-white/70 mb-2">
          {ringLabel}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {ringArtists.map((a) => {
            const on = sel.artists.includes(a);
            const count = artistCounts[a] ?? 0;

            return (
              <button
                key={a}
                onMouseDown={() => onArtistMouseDown(a, false)}
                onMouseUp={onArtistMouseUp}
                onMouseLeave={onArtistMouseUp}
                onTouchStart={() => onArtistMouseDown(a, false)}
                onTouchEnd={onArtistMouseUp}
                onClick={(e) => {
                  onArtistClick(a);
                  handleArtistClick(a, e);
                }}
                className={`px-3 py-1.5 sm:py-2 rounded-lg border text-[11px] sm:text-xs truncate transition ${
                  on
                    ? "bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-[#C084FC] text-white hover:border-[#B794F4]"
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"
                }`}
                title={`${a} · ${count} tracks`}
                style={{ WebkitUserSelect: "none" }}
              >
                {a}
              </button>
            );
          })}
        </div>
      </div>
    );
  })
) : (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 mb-4">
    {activeArtistList.map((a) => {
      const on = sel.artists.includes(a);
      const count = artistCounts[a] ?? 0;

      return (
        <button
          key={a}
          onMouseDown={() => onArtistMouseDown(a, false)}
          onMouseUp={onArtistMouseUp}
          onMouseLeave={onArtistMouseUp}
          onTouchStart={() => onArtistMouseDown(a, false)}
          onTouchEnd={onArtistMouseUp}
          onClick={(e) => {
            onArtistClick(a);
            handleArtistClick(a, e);
          }}
          className={`px-3 py-1.5 sm:py-2 rounded-lg border text-[11px] sm:text-xs truncate transition ${
            on
              ? "bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] border-[#C084FC] text-white hover:border-[#B794F4]"
              : "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"
          }`}
          title={`${a} · ${count} tracks`}
          style={{ WebkitUserSelect: "none" }}
        >
          {a}
        </button>
      );
    })}
  </div>
)}

{dockedArtistList.length > 0 && (
  <div className="mb-8">
    <h3 className="text-[11px] sm:text-xs text-red-300 mb-2">
      Artist Dry Dock (⚓ excluded from future playlists)
    </h3>

    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
      {dockedArtistList.map((a) => {
        const count = artistCounts[a] ?? 0;

        return (
          <button
            key={a}
            onMouseDown={() => onArtistMouseDown(a, true)}
            onMouseUp={onArtistMouseUp}
            onMouseLeave={onArtistMouseUp}
            onTouchStart={() => onArtistMouseDown(a, true)}
            onTouchEnd={onArtistMouseUp}
            onClick={(e) => {
              onArtistClick(a);
              handleArtistClick(a, e);
            }}
            className="px-3 py-1.5 sm:py-2 rounded-lg border text-[11px] sm:text-xs truncate transition bg-red-900/30 border-red-600/40 text-red-300"
            title={`${a} · ${count} tracks · ⚓ Artist Dry Docked`}
            style={{ WebkitUserSelect: "none" }}
          >
            ⚓ {a}
          </button>
        );
      })}
    </div>
  </div>
)}

{/* Tracks (active) */}
<h2 className="text-green-300 text-sm mb-2">
  Tracks{" "}
  {mode === "dryDocked" && (
    <span className="text-white/50">(Dry Dock View)</span>
  )}
</h2>

{mode === "emotion" || mode === "decade" ? (
  (() => {
    const groupedTracks: Record<string, Record<string, Track[]>> = {};

    visibleTracks.forEach((t) => {
      const artist = t.artist || "Unknown Artist";
      const group =
        mode === "decade"
          ? decadeLabel(t.year)
          : String(t.artistRing ?? 5);

      if (!groupedTracks[group]) groupedTracks[group] = {};
      if (!groupedTracks[group][artist]) groupedTracks[group][artist] = [];

      groupedTracks[group][artist].push(t);
    });

    const sortedGroups =
      mode === "decade"
        ? Object.keys(groupedTracks).sort((a, b) => b.localeCompare(a))
        : Object.keys(groupedTracks).sort((a, b) => Number(a) - Number(b));

    const groupLabel = (g: string) =>
      mode === "decade"
        ? g
        : Number(g) === 0
        ? "Core"
        : `Ring ${g}`;

    return (
      <div className="space-y-6 sm:space-y-8 mb-8">
        {sortedGroups.map((group) => {
          const artists = Object.keys(groupedTracks[group]).sort((a, b) =>
            a.localeCompare(b)
          );

          return (
            <div key={group}>
              <h3 className="text-[13px] sm:text-sm text-cyan-300 mb-3">
                {groupLabel(group)}
              </h3>

              <div className="space-y-4 sm:space-y-5">
                {artists.map((artist) => (
                  <div key={artist}>
                    <div className="text-[11px] sm:text-xs text-violet-300 mb-2">
                      {artist}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                      {groupedTracks[group][artist].map((t) => {
                        const key = trackKey(t);
                        const artistDocked = artistDryDocked.has(
                          (t.artist || "").toLowerCase()
                        );

                        const isDocked =
                          dryDocked.has(key) || artistDocked;

                        return (
                          <div
                            key={key}
                            onMouseDown={() => onTileMouseDown(t)}
                            onMouseUp={onTileMouseUp}
                            onPointerDown={() => onTileMouseDown(t)}
                            onPointerUp={onTileMouseUp}
                            onClick={() => onTileClick(t)}
                            className={`p-2.5 sm:p-3 rounded-lg border text-[11px] sm:text-xs transition cursor-pointer ${
                              isDocked
                                ? "bg-red-900/30 border-red-600/40 text-red-300"
                                : "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"
                            }`}
                            title={`${t.artist} · ${t.title}`}
                          >
                            <p className="font-semibold truncate">
                              {t.title}
                            </p>

                            <p className="text-[10px] text-white/60 truncate">
                              {t.artist}
                            </p>

                            <p className="text-[10px] text-white/40">
                              {resolveGenre(t)} · {t.year || "—"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  })()
) : (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 mb-8">
    {visibleTracks.map((t) => {
      const key = trackKey(t);

      const artistDocked = artistDryDocked.has(
        (t.artist || "").toLowerCase()
      );

      const isDocked = dryDocked.has(key) || artistDocked;
      const isSel = sel.tracks.includes(t.title);

      return (
        <div
          key={key}
          onMouseDown={() => onTileMouseDown(t)}
          onMouseUp={onTileMouseUp}
          onClick={() => onTileClick(t)}
          className={`p-2.5 sm:p-3 rounded-lg border text-[11px] sm:text-xs transition cursor-pointer ${
            isDocked
              ? "bg-red-900/30 border-red-600/40 text-red-300"
              : isSel
              ? "bg-cyan-800/40 border-cyan-400 text-cyan-200"
              : "bg-white/5 border-white/10 hover:bg-white/10 text-neutral-200"
          }`}
          title={`${t.artist} · ${t.title}`}
        >
          <p className="font-semibold truncate">
            {t.title}
          </p>

          <p className="text-[10px] text-white/60 truncate">
            {t.artist}
          </p>

          <p className="text-[10px] text-white/40">
            {resolveGenre(t)} · {t.year || "—"}
          </p>
        </div>
      );
    })}
  </div>
)}

{/* Dry Docked Tracks section at bottom (hidden in Dry Dock view since it's already filtered) */}
{mode !== "dryDocked" && dockedTracks.length > 0 && (
  <div className="mb-16">
    <h3 className="text-[11px] sm:text-xs text-red-300 mb-2">
      Dry Docked Tracks (⚓ excluded from future playlists)
    </h3>

    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
      {dockedTracks.map((t) => {
        const key = trackKey(t);

        return (
          <div
            key={key}
            onMouseDown={() => onTileMouseDown(t)}
            onMouseUp={onTileMouseUp}
            onClick={() => onTileClick(t)}
            className="p-2.5 sm:p-3 rounded-lg border text-[11px] sm:text-xs transition cursor-pointer bg-red-900/30 border-red-600/40 text-red-300"
            title={`${t.artist} · ${t.title}`}
          >
            <p className="font-semibold truncate">
              {t.title}
            </p>

            <p className="text-[10px] text-white/70 truncate">
              {t.artist}
            </p>

            <p className="text-[10px] text-white/50">
              {resolveGenre(t)} · {t.year || "—"}
            </p>
          </div>
        );
      })}
    </div>
  </div>
)}

{/* Artist Dry Dock Confirmation Modal (Dock) */}
{artistConfirming && (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
    <div className="bg-[#0a0f20] border border-white/10 rounded-2xl p-5 sm:p-6 max-w-sm w-full text-center">
      <h3 className="text-base sm:text-lg font-semibold mb-2 text-amber-300">
        ⚓ Dry Dock This Artist?
      </h3>

      <p className="text-[13px] sm:text-sm mb-4 text-white/70">
        All tracks by{" "}
        <span className="font-semibold text-white">
          {artistConfirming}
        </span>{" "}
        will be excluded from future builds.
      </p>/Users/jha/Desktop/Screenshot 2026-05-05 at 7.19.01 PM.png

      {/* Artist Ring Assignment */}
      <div className="mb-4 relative z-10">
        <p className="text-[11px] sm:text-xs text-cyan-300 mb-2">
          Assign Artist Ring
        </p>

        {(() => {
          const currentRing =
            tracks.find((t) => t.artist === artistConfirming)?.artistRing ?? 0;

          const ringClass = (ring: number) =>
            ring === currentRing
              ? "px-3 py-1 rounded-full bg-cyan-700/40 border border-cyan-400 text-[11px] sm:text-xs"
              : "px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] sm:text-xs";

          return (
            <div className="flex flex-wrap justify-center gap-2">

              <button
                onClick={() => {
                  assignArtistRing(artistConfirming, 0);
                  setArtistConfirming(null);
                }}
                className={ringClass(0)}
              >
                Core
              </button>

              <button
                onClick={() => {
                  assignArtistRing(artistConfirming, 1);
                  setArtistConfirming(null);
                }}
                className={ringClass(1)}
              >
                Ring 1
              </button>

              <button
                onClick={() => {
                  assignArtistRing(artistConfirming, 2);
                  setArtistConfirming(null);
                }}
                className={ringClass(2)}
              >
                Ring 2
              </button>

              <button
                onClick={() => {
                  assignArtistRing(artistConfirming, 3);
                  setArtistConfirming(null);
                }}
                className={ringClass(3)}
              >
                Ring 3
              </button>

              <button
                onClick={() => {
                  assignArtistRing(artistConfirming, 4);
                  setArtistConfirming(null);
                }}
                className={ringClass(4)}
              >
                Ring 4
              </button>

            </div>
          );
        })()}
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={() => {
            if (!artistConfirming) return;
            toggleArtistDryDock(artistConfirming);
            setArtistConfirming(null);
          }}
          className="px-4 py-2 rounded-full bg-red-700 hover:bg-red-600 text-white text-[13px] sm:text-sm"
        >
          Yes, Dock Artist
        </button>

        <button
          onClick={() => setArtistConfirming(null)}
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-[13px] sm:text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

{/* Artist Restore Confirmation Modal */}
{restoreArtistConfirming && (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
    <div className="bg-[#0a0f20] border border-white/10 rounded-2xl p-5 sm:p-6 max-w-sm w-full text-center">
      <h3 className="text-base sm:text-lg font-semibold mb-2 text-amber-300">
        🌀 Restore This Artist From Dry Dock?
      </h3>

      <p className="text-[13px] sm:text-sm mb-4 text-white/70">
        All tracks by{" "}
        <span className="font-semibold text-white">
          {restoreArtistConfirming}
        </span>{" "}
        will be eligible for future builds again.
      </p>

      <div className="flex justify-center gap-3">
        <button
          onClick={() => {
            toggleArtistDryDock(restoreArtistConfirming);
            setRestoreArtistConfirming(null);
          }}
          className="px-4 py-2 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white text-[13px] sm:text-sm"
        >
          Yes, Restore Artist
        </button>

        <button
          onClick={() => setRestoreArtistConfirming(null)}
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-[13px] sm:text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

{/* Dry Dock Confirmation Modal (Tracks) */}
{confirming && (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
    <div className="bg-[#0a0f20] border border-white/10 rounded-2xl p-5 sm:p-6 max-w-sm w-full text-center">
      <h3 className="text-base sm:text-lg font-semibold mb-2 text-amber-300">
        ⚓ Dry Dock This Track?
      </h3>

      <p className="text-[13px] sm:text-sm mb-4 text-white/70">
        “{confirming.title}” by {confirming.artist}
      </p>

      <div className="flex justify-center gap-3">
        <button
          onClick={() => {
            dryDock(confirming);
            setConfirming(null);
          }}
          className="px-4 py-2 rounded-full bg-red-700 hover:bg-red-600 text-white text-[13px] sm:text-sm"
        >
          Yes, Dock
        </button>

        <button
          onClick={() => setConfirming(null)}
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-[13px] sm:text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

{/* Track Restore Confirmation Modal */}
{restoreTrackConfirming && (
  <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
    <div className="bg-[#0a0f20] border border-white/10 rounded-2xl p-5 sm:p-6 max-w-sm w-full text-center">
      <h3 className="text-base sm:text-lg font-semibold mb-2 text-amber-300">
        🌀 Restore This Track From Dry Dock?
      </h3>

      <p className="text-[13px] sm:text-sm mb-4 text-white/70">
        “{restoreTrackConfirming.title}” by{" "}
        {restoreTrackConfirming.artist}
      </p>

      <div className="flex justify-center gap-3">
        <button
          onClick={() => {
            restoreDock(restoreTrackConfirming);
            setRestoreTrackConfirming(null);
          }}
          className="px-4 py-2 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white text-[13px] sm:text-sm"
        >
          Yes, Restore
        </button>

        <button
          onClick={() => setRestoreTrackConfirming(null)}
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-[13px] sm:text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// 🔐 Huber Protocol Footer
// This is the complete file delivered in full.
// Build tag: MusicLibraryScreen_v21F_CargoHold_DockSectionsAndRestore_Nov16_2025
// Safe changes:
//   - Separated active tracks from docked tracks; docked tracks now in bottom section
//   - Unified dock color for artists + tracks using existing dry-docked track palette
//   - Added 3s long-press restore for docked artists + tracks (with confirmation modals)
//   - Preserved all existing seasonal, sorting, selection, and navigation logic
// -----------------------------------------------------------------------------
