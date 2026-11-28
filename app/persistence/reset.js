import { clear, setMeta } from "./db.js";
import { DB_VERSION } from "./db.js";
import { logActivity } from "./activity.js";
import { resetPreferences } from "./preferences.js";
import { discardPending } from "./autosave.js";

/**
 * Clears progress, attempts, activity, and optionally drafts/preferences.
 * Language and theme are preserved unless resetPrefs is true.
 */
export async function resetCourse({ clearDrafts = true, resetPrefs = false } = {}) {
  discardPending();
  await clear(["progress", "attempts", "activity"]);
  if (clearDrafts) await clear("drafts");
  if (resetPrefs) resetPreferences();

  await clear("meta");
  await setMeta("schemaVersion", DB_VERSION);
  await setMeta("lastResetAt", Date.now());
  await logActivity("courseReset");

  return { draftsCleared: clearDrafts, prefsReset: resetPrefs };
}
