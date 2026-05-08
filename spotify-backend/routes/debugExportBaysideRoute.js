// ============================================================================
// 🏖️ DeepWavz Backend Debug — Export Bayside Music Store
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Allow manual inspection of all culturally-enriched tracks
//   • Returns BOTH frontend + backend profiles (if available)
//   • Zero mutation, zero writes, zero side effects
//   • Enables OSU student to verify emotions across library
//
// Huber Protocol:
//   • Additive-only
//   • No rewrites to any other file
//   • Safe for all environments
// ============================================================================

export async function debugExportBaysideRoute(req, res) {
  try {
    const store = globalThis?.BaysideMusicStore;

    if (!store) {
      return res.status(500).json({
        error: "BaysideMusicStore not initialized",
      });
    }

    const all = store.all(); // full in-memory map → array

    return res.json({
      ok: true,
      count: all.length,
      exportedAt: Date.now(),
      data: all,
    });

  } catch (err) {
    console.error("❌ Bayside export failed", err);

    return res.status(500).json({
      error: "Failed to export Bayside store",
      detail: err?.message || err,
    });
  }
}
