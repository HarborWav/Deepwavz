// playlistBuilder_v1_ProtocolStable.ts
// Oct 21 — Protocol-stable stub: pure TypeScript, no deps
// Consumes 6 journey params and returns a deterministic mock playlist.
// Safe to import from any screen. Uses localMoodMap.json if present.

import moodMap from "./localMoodMap.json";

export type SourceMode = "streaming" | "local";

export type JourneyParams = {
  currentMood: string;
  desiredMood: string;
  environment: string;
  activity: string;
  duration: number;     // minutes
  energyLevel: number;  // 0-100 (we’re currently passing Discovery here as a proxy)
  sourceMode: SourceMode;
};

export type Track = {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  energy: number;   // 0-100
  source: SourceMode;
  tags: string[];   // [mood, environment, activity]
};

export type PlaylistResult = {
  tracks: Track[];
  summary: {
    estMinutes: number;
    estCount: number;
    targetEnergy: number;
    targetBPM: number;
  };
  debug: {
    usedDesiredEnergy?: number;
    seed: number;
    params: JourneyParams;
  };
};

// ---------- helpers ----------
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function hashString(s: string): number {
  // tiny deterministic hash
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0);
}

function pick<T>(arr: T[], seed: number, i: number): T {
  if (!arr.length) throw new Error("pick(): empty array");
  const idx = Math.abs((seed + i * 101) % arr.length);
  return arr[idx];
}

function mapEnergyToBPM(energy: number): number {
  // map 0–100 energy to 60–140 BPM
  return Math.round(60 + (energy / 100) * 80);
}

// ---------- core ----------
export function buildPlaylist(params: JourneyParams): PlaylistResult {
  const seed = hashString(
    [
      params.currentMood,
      params.desiredMood,
      params.environment,
      params.activity,
      params.duration,
      params.energyLevel,
      params.sourceMode,
    ].join("|")
  );

  // target energy: prefer desired mood’s baseline from moodMap, else use user dial
  const desired = (moodMap as any)[params.desiredMood] || null;
  const desiredEnergy = desired?.energy ?? params.energyLevel ?? 50;
  const targetEnergy = clamp(Math.round(desiredEnergy), 0, 100);
  const targetBPM = mapEnergyToBPM(targetEnergy);

  // track count heuristic: ~3.5 min per track (safe average)
  const estCount = clamp(Math.max(3, Math.round(params.duration / 3.5)), 3, 50);

  // name pools (simple + deterministic)
  const artistPool =
    params.sourceMode === "local"
      ? ["Local Ensemble", "Home Studio", "Indie Vault", "Archive Cuts", "Private Mixes"]
      : ["Ocean Drive", "Neon Aurora", "Skyline Echo", "Velvet Circuit", "Golden Hour"];

  const titleAdjectives = [
    "Soft", "Golden", "Midnight", "Shimmer", "Quiet", "Crimson", "Moonlit", "Amber", "Silver", "Dusk"
  ];
  const titleNouns = [
    "Waves", "Hearts", "Trails", "Reflections", "Windows", "Lanterns", "Steps", "Signals", "Horizon", "Clouds"
  ];

  // build tracks
  const tracks: Track[] = Array.from({ length: estCount }).map((_, i) => {
    const energyJitter = ((seed >> (i % 16)) & 7) - 3; // -3..+3
    const bpmJitter = ((seed >> ((i + 7) % 16)) & 5) - 2; // -2..+2
    const energy = clamp(targetEnergy + energyJitter, 0, 100);
    const bpm = clamp(targetBPM + bpmJitter, 60, 180);

    const artist = pick(artistPool, seed, i);
    const adj = pick(titleAdjectives, seed, i + 1);
    const noun = pick(titleNouns, seed, i + 2);

    const title = `${adj} ${noun}`;
    const id = `trk_${seed.toString(16)}_${i}`;

    return {
      id,
      title,
      artist,
      bpm,
      energy,
      source: params.sourceMode,
      tags: [params.desiredMood, params.environment, params.activity],
    };
  });

  return {
    tracks,
    summary: {
      estMinutes: params.duration,
      estCount,
      targetEnergy,
      targetBPM,
    },
    debug: {
      usedDesiredEnergy: desired?.energy,
      seed,
      params,
    },
  };
}

export default buildPlaylist;
