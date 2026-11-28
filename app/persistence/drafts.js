import { clear, getAll, get, put, remove } from "./db.js";

export async function getDraft(exerciseId) {
  return get("drafts", exerciseId);
}

export async function saveDraft({ exerciseId, css, html = null }) {
  return put("drafts", {
    exerciseId,
    css: String(css ?? ""),
    html: html === null ? null : String(html),
    updatedAt: Date.now(),
  });
}

export async function deleteDraft(exerciseId) {
  return remove("drafts", exerciseId);
}

export async function getAllDrafts() {
  return getAll("drafts");
}

export async function deleteAllDrafts() {
  return clear("drafts");
}
