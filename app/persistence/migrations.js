/**
 * Versioned IndexedDB migrations. Each migration runs inside the upgrade
 * transaction created by indexedDB.open().
 */

function ensureStore(db, name, options, indexes = []) {
  if (db.objectStoreNames.contains(name)) return;
  const store = db.createObjectStore(name, options);
  for (const [indexName, keyPath, unique] of indexes) {
    store.createIndex(indexName, keyPath, { unique });
  }
}

function ensureIndex(transaction, storeName, indexName, keyPath, unique = false) {
  const store = transaction.objectStore(storeName);
  if (!store.indexNames.contains(indexName)) {
    store.createIndex(indexName, keyPath, { unique });
  }
}

export const MIGRATIONS = Object.freeze([
  {
    version: 1,
    name: "base-stores",
    up(db) {
      ensureStore(
        db,
        "progress",
        { keyPath: "id" },
        [
          ["kind", "kind", false],
          ["updatedAt", "updatedAt", false],
        ]
      );
      ensureStore(
        db,
        "attempts",
        { keyPath: "id", autoIncrement: true },
        [
          ["exerciseId", "exerciseId", false],
          ["at", "at", false],
        ]
      );
      ensureStore(
        db,
        "drafts",
        { keyPath: "exerciseId" },
        [["updatedAt", "updatedAt", false]]
      );
      ensureStore(
        db,
        "activity",
        { keyPath: "id", autoIncrement: true },
        [
          ["at", "at", false],
          ["type", "type", false],
        ]
      );
      ensureStore(db, "meta", { keyPath: "key" });
    },
  },
  {
    version: 2,
    name: "progress-and-challenge-indexes",
    up(db, transaction) {
      ensureIndex(transaction, "progress", "refId", "refId");
      ensureIndex(transaction, "attempts", "challengeId", "challengeId");
    },
  },
]);

export function runMigrations(db, oldVersion, transaction) {
  for (const migration of MIGRATIONS) {
    if (migration.version <= oldVersion) continue;
    if (migration.version > db.version) continue;
    migration.up(db, transaction);
  }
}
