// ============================================================================
// 🏖️ Bayside Music Store — Backend Edition (v2.0, Persistent)
// ----------------------------------------------------------------------------
// PURPOSE:
//   • Backend source of truth for enriched tracks (backendProfile)
//   • JSON-on-disk persistence (survives server restarts)
//   • Accepts backend upserts + exports
//   • NOT USED by playlist builder yet (dark storage)
//   • Huber-safe: additive, self-contained, no external rewrites
//
// API (compatible with v1.1):
//   • has(trackId): boolean
//   • get(trackId): record | undefined
//   • all(): record[]
//   • size(): number
//   • upsert(record): void
//   • updateBackendProfile(trackId, payload): void
//   • exportAll(): record[]
//   • wipe(): void            // NEW — clear store + persist
//   • saveNow(): void         // NEW — force disk flush
// ============================================================================

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// ---------------------------------------------------------------------------
// Resolve stable path for JSON DB (ESM-safe __dirname)
// ---------------------------------------------------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// You can tweak these if you want a different folder/file name.
const BAYSIDE_DB_DIR = path.join(__dirname, "..", "data");
const BAYSIDE_DB_PATH = path.join(BAYSIDE_DB_DIR, "bayside_backend_store.json");

// ---------------------------------------------------------------------------
// Small helper: ensure directory exists
// ---------------------------------------------------------------------------
function ensureDirExists(dirPath) {
  try {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  } catch (err) {
    console.warn("⚠️ [BAYSIDE BACKEND] Failed to ensure directory:", {
      dirPath,
      err,
    });
  }
}

// ---------------------------------------------------------------------------
// Small helper: safe JSON write (atomic via temp file + rename)
// ---------------------------------------------------------------------------
function writeJsonAtomic(filePath, data) {
  try {
    const tmpPath = `${filePath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tmpPath, filePath);
  } catch (err) {
    console.error("❌ [BAYSIDE BACKEND] Failed to write DB file:", {
      filePath,
      err,
    });
  }
}

// ============================================================================
// 🧠 BaysideStoreBackend — Persistent JSON Map
// ============================================================================
export class BaysideStoreBackend {
  constructor() {
    /** @type {Map<string, any>} */
    this.store = new Map();
    this.dbPath = BAYSIDE_DB_PATH;

    ensureDirExists(BAYSIDE_DB_DIR);
    this._loadFromDisk();
  }

  // -------------------------------------------------------------------------
  // 🔄 Internal: Load DB from disk into Map
  // -------------------------------------------------------------------------
  _loadFromDisk() {
    try {
      if (!fs.existsSync(this.dbPath)) {
        console.log(
          "🏖️ [BAYSIDE BACKEND] No existing DB file found, starting fresh:",
          this.dbPath
        );
        this._flushToDisk(); // create empty file
        return;
      }

      const raw = fs.readFileSync(this.dbPath, "utf-8").trim();
      if (!raw) {
        console.log(
          "🏖️ [BAYSIDE BACKEND] DB file empty, starting with empty store"
        );
        return;
      }

      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) {
        for (const rec of arr) {
          if (rec && rec.trackId) {
            this.store.set(rec.trackId, rec);
          }
        }
        console.log(
          "🏖️ [BAYSIDE BACKEND] Loaded records from DB:",
          this.store.size
        );
      } else {
        console.warn(
          "⚠️ [BAYSIDE BACKEND] DB file did not contain an array, ignoring"
        );
      }
    } catch (err) {
      console.error(
        "❌ [BAYSIDE BACKEND] Failed to load DB file, starting fresh",
        {
          dbPath: this.dbPath,
          err,
        }
      );
      // On parse errors, start with a clean store but keep the old file around.
      this.store = new Map();
    }
  }

  // -------------------------------------------------------------------------
  // 💾 Internal: Flush Map to disk as JSON array
  // -------------------------------------------------------------------------
  _flushToDisk() {
    try {
      const arr = Array.from(this.store.values());
      writeJsonAtomic(this.dbPath, arr);
      console.log(
        "🏖️ [BAYSIDE BACKEND] DB flushed to disk. Records:",
        arr.length
      );
    } catch (err) {
      console.error("❌ [BAYSIDE BACKEND] Failed to flush DB:", {
        dbPath: this.dbPath,
        err,
      });
    }
  }

  // -------------------------------------------------------------------------
  // Public helpers (debug / workers)
  // -------------------------------------------------------------------------
  has(trackId) {
    return this.store.has(trackId);
  }

  get(trackId) {
    return this.store.get(trackId);
  }

  all() {
    return Array.from(this.store.values());
  }

  size() {
    return this.store.size;
  }

  // -------------------------------------------------------------------------
  // 🆙 Upsert base record
  //   • Merges new record into existing one
  //   • Persists to disk
  // -------------------------------------------------------------------------
  upsert(record) {
    if (!record || !record.trackId) {
      console.warn(
        "⚠️ [BAYSIDE BACKEND] upsert called without trackId, ignoring",
        record
      );
      return;
    }

    const existing = this.store.get(record.trackId) || {};
    const merged = {
      ...existing,
      ...record,
      // normalize core identity fields
      trackId: record.trackId,
      title: record.title ?? existing.title,
      artist: record.artist ?? existing.artist,
      spotifyArtistId: record.spotifyArtistId ?? existing.spotifyArtistId,
    };

    this.store.set(record.trackId, merged);
    this._flushToDisk();
  }

  // -------------------------------------------------------------------------
  // 🎛️ Merge backend-specific fields into an existing record
  //   • Intended for use by enrichment batch worker
  // -------------------------------------------------------------------------
  updateBackendProfile(trackId, payload) {
    const rec = this.store.get(trackId);
    if (!rec) {
      console.warn(
        "⚠️ [BAYSIDE BACKEND] updateBackendProfile called for missing trackId",
        trackId
      );
      return;
    }

    const merged = {
      ...rec,
      backendProfile: payload.backendProfile ?? rec.backendProfile,
      backendConfidence:
        payload.backendConfidence ?? rec.backendConfidence,
      backendSeenAt: payload.backendSeenAt ?? rec.backendSeenAt,
    };

    this.store.set(trackId, merged);
    this._flushToDisk();
  }

  // -------------------------------------------------------------------------
  // 📤 Export all records (for debug route / analytics)
  // -------------------------------------------------------------------------
  exportAll() {
    return Array.from(this.store.values());
  }

  // -------------------------------------------------------------------------
  // 🧹 Wipe store (for re-running experiments)
  //   • Clears Map and flushes empty array to disk
  // -------------------------------------------------------------------------
  wipe() {
    this.store.clear();
    this._flushToDisk();
    console.log("🧹 [BAYSIDE BACKEND] Store wiped.");
  }

  // -------------------------------------------------------------------------
  // 💾 Explicit flush hook (if you want batch writes)
  // -------------------------------------------------------------------------
  saveNow() {
    this._flushToDisk();
  }
}

// ---------------------------------------------------------------------------
// Singleton registration (globalThis)
// ---------------------------------------------------------------------------
if (!globalThis.BaysideStoreBackend) {
  globalThis.BaysideStoreBackend = new BaysideStoreBackend();
}

// ⭐ Keep naming compatibility with existing code
globalThis.BaysideMusicStore = globalThis.BaysideStoreBackend;

export const BaysideBackend = globalThis.BaysideStoreBackend;
