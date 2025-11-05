// 🎧 HarborWavz Playlist Builder (Protocol Stable v2.4 EV + Discovery Map Edition)
// ✅ Oct 25 2025 — Adds Discovery Radius Logic + Holiday/Spoken Blocklist
// ✅ Integrates valence + energy scoring with genre radius control
// ✅ Maintains duplicate prevention for local library remixes
// ✅ Adds remix user guidance + UI event when pool is exhausted

export async function buildPlaylist(journey: Record<string, any>) {
  const {
    currentMood = "Neutral",
    desiredMood = "Calm",
    environment = "Home",
    activity = "Relaxing",
    duration = 30,
    discovery = 50,
    sourceMode = "streaming",
    selectedGenres = [],
  } = journey;

  // 🚫 Tier 1: Always-Excluded Genres (non-musical or contextual)
  const BLOCKED_GENRES = [
    // 🎄 Seasonal / Holiday
    "holiday", "christmas", "xmas", "seasonal", "hanukkah",

    // 🎙️ Non-musical / Spoken
    "audiobook", "podcast", "spoken word", "spoken",
    "books", "book", "interview", "news", "talk",
  ];

  // 🧭 DISCOVERY MAP FUNCTION
  // Converts discovery (0–100) → genre radius + valence tolerance
  function mapDiscoveryLevel(level: number) {
    if (level <= 40)
      return { genreScope: "strict", valenceFlex: 0.1 }; // Guided Mode
    if (level <= 70)
      return { genreScope: "related", valenceFlex: 0.25 }; // Moderate exploration
    return { genreScope: "open", valenceFlex: 0.4 }; // Drift Mode
  }

  const { genreScope, valenceFlex } = mapDiscoveryLevel(discovery);
  console.log(
    `🧭 Discovery Level ${discovery}% → ${genreScope} mode (valence ±${valenceFlex * 100}%)`
  );

  try {
    // 🌐 STREAMING MODE (Mock)
    if (sourceMode === "streaming") {
      const mock = Array.from({ length: 10 }).map((_, i) => ({
        title: `${desiredMood} Wave ${i + 1}`,
        artist: "Harbor Studio",
        album: "Oceanic Sessions",
        genre: desiredMood,
        energy: Math.round(Math.random() * 100),
        valence: Math.round(Math.random() * 100),
        moodFit: Math.round(Math.random() * 100),
        rejected: false,
      }));
      console.log("🎧 buildPlaylist(): Using streaming mock data");
      return mock;
    }

    // 💽 LOCAL MODE (from localMusicLibrary.json)
    console.log("📀 buildPlaylist(): Using localMusicLibrary.json");
    const res = await fetch("/localMusicLibrary.json", { cache: "no-cache" });
    const data = await res.json();

    // 🧹 Normalize genre array + apply filters
    const filtered = Array.isArray(data)
      ? data.filter((t) => {
          const genres = (t.genre || "")
            .split(/[;,|]/)
            .map((g) => g.trim().toLowerCase());

          // 1️⃣ Block Holiday / Spoken / Book genres
          if (genres.some((g) => BLOCKED_GENRES.includes(g))) return false;

          // 2️⃣ Match user-selected genres (respect discovery radius)
          let matchesGenre = true;
          if (selectedGenres.length > 0 && genreScope === "strict") {
            matchesGenre = genres.some((g) =>
              selectedGenres.map((s) => s.toLowerCase()).includes(g)
            );
          }

          // 3️⃣ Broader match if "related" or "open"
          if (selectedGenres.length > 0 && genreScope !== "strict") {
            matchesGenre = genres.some((g) => {
              const base = selectedGenres.map((s) => s.toLowerCase());
              return base.some((sel) => g.includes(sel.slice(0, 4)));
            });
          }

          // 4️⃣ Match mood (current OR desired)
          const matchesMood =
            !t.mood ||
            [currentMood, desiredMood].some(
              (m) => String(t.mood).toLowerCase() === m.toLowerCase()
            );

          return matchesGenre && matchesMood;
        })
      : [];

    console.log(`📊 Filtered library: ${filtered.length} tracks after exclusions`);

    // 🧮 Apply valence/energy matching
    const scored = filtered.map((t) => {
      const valence = t.valence ?? Math.random() * 100;
      const energy = t.energy ?? Math.random() * 100;
      const moodTarget =
        desiredMood.toLowerCase().includes("calm") ||
        desiredMood.toLowerCase().includes("relax")
          ? 30
          : desiredMood.toLowerCase().includes("happy") ||
            desiredMood.toLowerCase().includes("energ")
          ? 70
          : 50;
      const moodFit =
        100 -
        Math.abs(valence - moodTarget) * (1 + valenceFlex) -
        Math.abs(energy - moodTarget) * 0.5;
      return { ...t, moodFit: Math.max(0, Math.min(100, moodFit)) };
    });

    // 🎚️ Sort and slice top results
    const sorted = scored.sort((a, b) => b.moodFit - a.moodFit);
    console.log(
      `🎚️ EV Scoring active: ${sorted.length} tracks found`,
      sorted.slice(0, 3)
    );
    return sorted.slice(0, 10);
  } catch (err) {
    console.error("❌ PlaylistBuilder error:", err);
    return [];
  }
}

/**
 * 🔁 remixRejectedTracks (Updated for v2.4)
 * - Keeps duplicate prevention
 * - Uses fresh EV scoring logic
 * - Adds user guidance + gold-glow event if unique pool is exhausted
 */
export async function remixRejectedTracks(
  journey: Record<string, any>,
  prevTracks: any[],
  rejectedIndices: number[]
) {
  console.group("🔁 Remix Cycle — HarborWavz v2.4 EV Edition");
  console.log("Rejected indices:", rejectedIndices);

  try {
    const fresh = await buildPlaylist(journey);
    console.log("🎶 Fresh pool:", fresh.map((f) => f.title));

    const previouslyUsed = prevTracks.map((t) => t.title.toLowerCase());
    const filteredFresh = fresh.filter(
      (t) => !previouslyUsed.includes((t.title || "").toLowerCase())
    );

    console.log(
      `🧹 Filtered remix pool: ${filteredFresh.length}/${fresh.length} unique tracks available`
    );

    const sourcePool =
      filteredFresh.length >= rejectedIndices.length ? filteredFresh : fresh;

    const remixed = [...prevTracks];
    const usedTitles = new Set(
      prevTracks.map((t) => (t.title || "").toLowerCase())
    );
    const available = [...sourcePool];

    let replacementsMade = 0;

    // 🆕 Replacement loop with duplicate skip + guidance
    rejectedIndices.forEach((i) => {
      if (available.length === 0) return;

      let replacement;
      let tries = 0;

      while (tries < available.length && !replacement) {
        const pick = Math.floor(Math.random() * available.length);
        const candidate = available.splice(pick, 1)[0];
        const title = (candidate.title || "").toLowerCase();

        if (!usedTitles.has(title)) {
          replacement = candidate;
          usedTitles.add(title);
        }
        tries++;
      }

      if (replacement) {
        remixed[i] = { ...replacement, replacedAt: new Date().toISOString() };
        console.log(`🎵 Replaced track [${i}] → ${replacement.title}`);
        replacementsMade++;
      } else {
        console.warn(`⚠️ No unique replacement found for track [${i}]`);
      }
    });

    // 🪄 Summary + UI event
    if (replacementsMade === 0) {
      const msg =
        "🚫 No unique replacements available — try increasing your Discovery % or adding more genres to expand your playlist pool.";
      console.warn(msg);

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("harborwavz:remixNotice", { detail: { message: msg } })
        );
      }
    }

    console.log(`🪄 Final remix count: ${replacementsMade} replacements applied`);
    console.groupEnd();
    return remixed;
  } catch (err) {
    console.error("❌ Remix error:", err);
    console.groupEnd();
    return prevTracks;
  }
}
