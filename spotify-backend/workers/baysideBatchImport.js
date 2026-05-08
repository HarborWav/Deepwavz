// ============================================================================
// 🏖️ Bayside Batch Import Worker (Startup Hydration v1)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • On backend startup, try to hydrate Bayside Music Store from a manifest file
//   • Safe if manifest is missing or malformed
//   • Safe if BaysideMusicStore is not present (frontend-only scenario)
//   • NO blocking, NO crashes — best-effort only
// ============================================================================

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function runBaysideBatchImport() {
  try {
    const manifestPath = path.join(__dirname, "..", "bayside_manifest.json");

    if (!fs.existsSync(manifestPath)) {
      console.log("🏖️ Bayside batch import: no manifest found, skipping.");
      return;
    }

    const raw = fs.readFileSync(manifestPath, "utf8");

    let records;
    try {
      records = JSON.parse(raw);
    } catch (err) {
      console.warn("⚠️ Bayside batch import: manifest JSON invalid, skipping.", err);
      return;
    }

    if (!Array.isArray(records)) {
      console.warn("⚠️ Bayside batch import: manifest is not an array, skipping.");
      return;
    }

    const store =
      globalThis &&
      (globalThis).BaysideMusicStore &&
      (globalThis).BaysideMusicStore.importBatch
        ? (globalThis).BaysideMusicStore
        : null;

    if (!store) {
      console.log(
        "🏖️ Bayside batch import: BaysideMusicStore not present (backend-only run), skipping."
      );
      return;
    }

    const count = store.importBatch(records);
    console.log(`🏖️ Bayside batch import: hydrated ${count} tracks from manifest.`);
  } catch (err) {
    console.warn("⚠️ Bayside batch import failed (non-blocking)", err);
  }
}
