import { DB_VERSION, getMeta, openDb, put, remove } from "./db.js";

const HEALTH_KEY = "storageHealthCheck";

/**
 * Performs a real write/delete round-trip. Opening the database alone does not
 * prove that quota or a read-only browser context will allow future saves.
 */
export async function inspectStorage() {
  const checkedAt = Date.now();
  try {
    await openDb();
    const schemaVersion = await getMeta("schemaVersion", DB_VERSION);
    await put("meta", { key: HEALTH_KEY, value: checkedAt });
    await remove("meta", HEALTH_KEY);

    let estimate = null;
    let persisted = null;
    try {
      if (navigator.storage?.estimate) {
        estimate = await navigator.storage.estimate();
      }
      if (navigator.storage?.persisted) {
        persisted = await navigator.storage.persisted();
      }
    } catch {
      // Quota information is optional; the write test above is authoritative.
    }

    return {
      ok: true,
      schemaVersion,
      usage: Number.isFinite(estimate?.usage) ? estimate.usage : null,
      quota: Number.isFinite(estimate?.quota) ? estimate.quota : null,
      persisted,
      checkedAt,
    };
  } catch (error) {
    try {
      await remove("meta", HEALTH_KEY);
    } catch {
      // Best effort cleanup; the original error is more useful.
    }
    return { ok: false, error, checkedAt };
  }
}

export function formatBytes(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value < 0) return "—";
  if (value < 1024) return `${Math.round(value)} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let amount = value / 1024;
  let index = 0;
  while (amount >= 1024 && index < units.length - 1) {
    amount /= 1024;
    index += 1;
  }
  return `${amount.toFixed(amount >= 10 ? 0 : 1)} ${units[index]}`;
}
