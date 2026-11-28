/**
 * IndexedDB wrapper. Schema changes are registered in migrations.js.
 *
 * Stores:
 *  - progress: one record per lesson/exercise/challenge
 *  - attempts: one record per exercise/challenge attempt
 *  - drafts: one record per exercise/challenge
 *  - activity: recent local events
 *  - meta: schema version and small app metadata
 */

import { runMigrations } from "./migrations.js";

const DB_NAME = "cssls";
export const DB_VERSION = 2;

let dbPromise = null;

export function isIndexedDbSupported() {
  return typeof indexedDB !== "undefined";
}

export function openDb() {
  if (!isIndexedDbSupported()) {
    return Promise.reject(new Error("IndexedDB is not supported"));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (error) {
      reject(error);
      return;
    }

    request.onupgradeneeded = () => {
      const db = request.result;
      runMigrations(db, request.oldVersion, request.transaction);
      const meta = request.transaction.objectStore("meta");
      meta.put({ key: "schemaVersion", value: DB_VERSION });
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(request.error ?? new Error("Could not open IndexedDB"));
    request.onblocked = () => reject(new Error("IndexedDB upgrade blocked by another tab"));
  });

  dbPromise.catch(() => {
    dbPromise = null;
  });

  return dbPromise;
}

export async function get(storeName, key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const request = tx.objectStore(storeName).get(key);
    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(request.error);
  });
}

export async function getAll(storeName) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const request = tx.objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result ?? []);
    request.onerror = () => reject(request.error);
  });
}

export async function put(storeName, value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).put(value);
    tx.oncomplete = () => resolve(value);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"));
  });
}

/**
 * Read-modify-write in one transaction. This prevents active-time updates from
 * overwriting a simultaneous completion or attempt record.
 */
export async function mutate(storeName, key, mutator) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const request = store.get(key);
    let result = null;

    request.onsuccess = () => {
      try {
        result = mutator(request.result ?? null) ?? null;
        if (result !== null) store.put(result);
      } catch (error) {
        try {
          tx.abort();
        } catch {
          // The transaction may already be aborting.
        }
        reject(error);
      }
    };
    request.onerror = () => reject(request.error);
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"));
  });
}

export async function remove(storeName, key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"));
  });
}

export async function clear(storeNames) {
  const db = await openDb();
  const names = Array.isArray(storeNames) ? storeNames : [storeNames];
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, "readwrite");
    for (const name of names) tx.objectStore(name).clear();
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"));
  });
}

export async function count(storeName) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readonly");
    const request = tx.objectStore(storeName).count();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getMeta(key, fallback = null) {
  const record = await get("meta", key);
  return record ? record.value : fallback;
}

export async function setMeta(key, value) {
  return put("meta", { key, value });
}
