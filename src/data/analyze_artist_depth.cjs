// ============================================================================
// 🎯 ANALYZE ARTIST DEPTH — RING-BASED SUPPLY GAP ANALYSIS
// Location: /src/data/analyze_artist_depth.cjs
// ============================================================================

const fs = require("fs");
const path = require("path");

// 🔧 UPDATE THIS PATH IF NEEDED
const LIB_PATH = path.join(__dirname, "localMusicLibrary.json");

// 🎯 RING TARGET CAPS (LOCKED)
function getRingCap(ring) {
  if (ring === 0) return 9;
  if (ring === 1) return 7;
  if (ring === 2) return 5;
  return 0;
}

// ----------------------------------------------------------------------------
// LOAD LIBRARY
// ----------------------------------------------------------------------------
function loadLibrary() {
  try {
    const raw = fs.readFileSync(LIB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("❌ Failed to load library:", err.message);
    process.exit(1);
  }
}

// ----------------------------------------------------------------------------
// BUILD ARTIST STATS
// ----------------------------------------------------------------------------
function buildArtistStats(tracks) {
  const stats = {};

  for (const t of tracks) {
    const artist = (t.artist || t.artists?.[0]?.name || "").toLowerCase();
    if (!artist) continue;

    const ring = t.artistRing;

    if (ring === undefined) continue; // 🚨 skip if no ring

    if (!stats[artist]) {
      stats[artist] = {
        artist,
        ring,
        count: 0,
      };
    }

    stats[artist].count++;
  }

  return stats;
}

// ----------------------------------------------------------------------------
// BUILD EXPANSION TARGETS
// ----------------------------------------------------------------------------
function buildExpansionTargets(stats) {
  const targets = [];

  for (const artist in stats) {
    const data = stats[artist];
    const cap = getRingCap(data.ring);

    if (data.ring <= 2 && data.count < cap) {
      targets.push({
        artist,
        ring: data.ring,
        currentCount: data.count,
        targetCount: cap,
        needed: cap - data.count,
      });
    }
  }

  return targets.sort((a, b) => {
    // prioritize lowest count first, then ring
    if (a.currentCount !== b.currentCount) {
      return a.currentCount - b.currentCount;
    }
    return a.ring - b.ring;
  });
}

// ----------------------------------------------------------------------------
// MAIN
// ----------------------------------------------------------------------------
function run() {
  console.log("\n🎯 ANALYZE ARTIST DEPTH\n");

  const tracks = loadLibrary();
  const stats = buildArtistStats(tracks);
  const targets = buildExpansionTargets(stats);

  console.log(`📊 Total artists: ${Object.keys(stats).length}`);
  console.log(`🎯 Expansion targets: ${targets.length}\n`);

  targets.slice(0, 25).forEach(t => {
    console.log(
      `🎧 ${t.artist} | ring ${t.ring} | ${t.currentCount}/${t.targetCount} → +${t.needed}`
    );
  });

  console.log("\n✅ DONE\n");
}

run();