import { clear, getAll, put } from "./db.js";

export async function logActivity(type, { refId = null, title = null, detail = null } = {}) {
  return put("activity", {
    type,
    refId,
    title,
    detail,
    at: Date.now(),
  });
}

export async function getRecentActivity(limit = 8) {
  const all = await getAll("activity");
  return all.sort((a, b) => b.at - a.at).slice(0, limit);
}

export async function clearActivity() {
  return clear("activity");
}
