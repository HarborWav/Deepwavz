// ============================================================================
// /api/debug/run-bayside-batch
// ============================================================================

import { runBaysideEnrichmentBatch } from "../workers/baysideEnrichmentWorker.js";

export async function debugRunBaysideBatchRoute(req, res) {
  try {
    const result = await runBaysideEnrichmentBatch();

    return res.json({
      ok: true,
      updated: result.updated,
      failed: result.failed,
      total: result.total
    });
  } catch (err) {
    console.error("❌ Batch Enrichment Error", err);
    return res.status(500).json({
      ok: false,
      error: err?.message || "Batch error"
    });
  }
}
