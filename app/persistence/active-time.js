export const DEFAULT_IDLE_TIMEOUT_MS = 60_000;
export const DEFAULT_TICK_MS = 15_000;
const MIN_PERSIST_MS = 1000;

/**
 * Counts time only inside an activity window. A long idle gap is never added
 * when the user returns: touch() starts a fresh window after the idle timeout.
 */
export function advanceActiveTime({
  now,
  lastActivity,
  countedUntil,
  visible = true,
  idleTimeout = DEFAULT_IDLE_TIMEOUT_MS,
}) {
  if (!visible || !Number.isFinite(now) || !Number.isFinite(lastActivity)) {
    return { delta: 0, countedUntil };
  }
  const activeUntil = Math.min(now, lastActivity + idleTimeout);
  const safeCounted = Number.isFinite(countedUntil) ? countedUntil : now;
  const nextCounted = Math.max(safeCounted, activeUntil);
  return { delta: Math.max(0, nextCounted - safeCounted), countedUntil: nextCounted };
}

export function createActiveTimeTracker({
  save,
  idleTimeout = DEFAULT_IDLE_TIMEOUT_MS,
  tick = DEFAULT_TICK_MS,
  now = Date.now,
} = {}) {
  let target = null;
  let visible = typeof document === "undefined" ? true : document.visibilityState !== "hidden";
  let lastActivity = now();
  let countedUntil = lastActivity;
  let interval = null;
  let started = false;
  let saveQueue = Promise.resolve();

  const activityEvents = ["pointerdown", "keydown", "input", "scroll"];

  function onActivity() {
    const timestamp = now();
    if (timestamp > lastActivity + idleTimeout) countedUntil = timestamp;
    lastActivity = timestamp;
  }

  function onVisibilityChange() {
    visible = document.visibilityState !== "hidden";
    const timestamp = now();
    if (visible) {
      countedUntil = timestamp;
      lastActivity = timestamp;
    } else {
      flush();
    }
  }

  function persist(kind, refId, delta) {
    if (!kind || !refId || delta < MIN_PERSIST_MS || typeof save !== "function") {
      return Promise.resolve(false);
    }
    saveQueue = saveQueue
      .catch(() => false)
      .then(() => save({ kind, refId, deltaMs: delta }))
      .then(() => true)
      .catch(() => false);
    return saveQueue;
  }

  function flush() {
    const timestamp = now();
    const advanced = advanceActiveTime({
      now: timestamp,
      lastActivity,
      countedUntil,
      visible,
      idleTimeout,
    });
    countedUntil = advanced.countedUntil;
    if (!target || advanced.delta <= 0) return saveQueue;
    return persist(target.kind, target.id, advanced.delta);
  }

  function setTarget(nextTarget) {
    const next = nextTarget?.kind && nextTarget?.id ? nextTarget : null;
    if (target?.kind === next?.kind && target?.id === next?.id) return saveQueue;

    const pending = flush();
    target = next;
    const timestamp = now();
    visible = typeof document === "undefined" ? true : document.visibilityState !== "hidden";
    countedUntil = timestamp;
    lastActivity = timestamp;
    return pending;
  }

  function start() {
    if (started || typeof document === "undefined") return;
    started = true;
    visible = document.visibilityState !== "hidden";
    lastActivity = now();
    countedUntil = lastActivity;
    for (const event of activityEvents) {
      document.addEventListener(event, onActivity, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", flush);
    interval = setInterval(flush, tick);
  }

  function stop() {
    if (!started || typeof document === "undefined") return;
    started = false;
    if (interval) clearInterval(interval);
    interval = null;
    for (const event of activityEvents) {
      document.removeEventListener(event, onActivity);
    }
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pagehide", flush);
    return flush();
  }

  return {
    start,
    stop,
    flush,
    setTarget,
    touch: onActivity,
    getState: () => ({ target, visible, lastActivity, countedUntil }),
  };
}
