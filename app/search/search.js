/** Pure bilingual search-index construction and ranking. No DOM or network. */

export const SEARCH_TYPES = Object.freeze([
  "module",
  "lesson",
  "exercise",
  "challenge",
  "reference",
]);

const TYPE_ORDER = new Map(SEARCH_TYPES.map((type, index) => [type, index]));

export function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function buildSearchIndex(content) {
  const entries = [];
  for (const module of content.modules ?? []) {
    entries.push(
      makeEntry({
        id: module.id,
        type: "module",
        title: module.title,
        summary: module.summary,
        body: [module.summary, module.description],
        moduleId: module.id,
        order: module.order,
        url: `#/course/${module.id}`,
      })
    );
  }
  for (const lesson of content.lessons ?? []) {
    entries.push(
      makeEntry({
        id: lesson.id,
        type: "lesson",
        title: lesson.title,
        summary: lesson.dek,
        body: [lesson.dek, lesson.objectives, lesson.sections, lesson.tags],
        moduleId: lesson.moduleId,
        order: lesson.order,
        minutes: lesson.estimatedMinutes,
        tags: lesson.tags,
        url: `#/lesson/${lesson.id}`,
      })
    );
  }
  for (const exercise of content.exercises ?? []) {
    entries.push(
      makeEntry({
        id: exercise.id,
        type: "exercise",
        title: exercise.title,
        summary: exercise.prompt,
        body: [
          exercise.prompt,
          exercise.instructions,
          exercise.requirements?.map((item) => [item.label, item.why]),
          exercise.tags,
          exercise.concepts,
        ],
        moduleId: exercise.moduleId,
        lessonId: exercise.lessonId,
        difficulty: exercise.difficulty,
        order: exercise.order,
        tags: [...(exercise.tags ?? []), ...(exercise.concepts ?? [])],
        url: `#/exercise/${exercise.id}`,
      })
    );
  }
  for (const challenge of content.challenges ?? []) {
    entries.push(
      makeEntry({
        id: challenge.id,
        type: "challenge",
        title: challenge.title,
        summary: challenge.summary,
        body: [
          challenge.summary,
          challenge.prompt,
          challenge.checklist,
          challenge.requirements?.map((item) => item.label),
          challenge.tags,
          challenge.concepts,
        ],
        difficulty: challenge.difficulty,
        track: challenge.track,
        minutes: challenge.estimatedMinutes,
        order: challenge.order,
        tags: [...(challenge.tags ?? []), ...(challenge.concepts ?? [])],
        url: `#/challenge/${challenge.id}`,
      })
    );
  }
  for (const entry of content.reference ?? []) {
    const title = { es: entry.name, en: entry.name };
    entries.push(
      makeEntry({
        id: entry.id,
        type: "reference",
        title,
        summary: entry.purpose,
        body: [
          entry.name,
          entry.syntax,
          entry.purpose,
          entry.values,
          entry.notes,
          entry.a11y,
          entry.compat,
        ],
        order: entry.name,
        tags: [entry.kind, entry.category, entry.name],
        url: `#/reference/${entry.id}`,
      })
    );
  }
  return entries;
}

export function searchIndex(index, query, options = {}) {
  const {
    type = "all",
    moduleId = "all",
    difficulty = "all",
    track = "all",
    limit = 50,
    offset = 0,
  } = options;
  const normalizedQuery = normalizeSearchText(query);
  const tokens = normalizedQuery.split(" ").filter(Boolean);
  const filtered = (index ?? []).filter((entry) => {
    if (type !== "all" && entry.type !== type) return false;
    if (moduleId !== "all" && entry.moduleId !== moduleId) return false;
    if (difficulty !== "all" && entry.difficulty !== difficulty) return false;
    if (track !== "all" && entry.track !== track) return false;
    return true;
  });

  const ranked = filtered
    .map((entry) => ({ entry, score: scoreEntry(entry, normalizedQuery, tokens) }))
    .filter((item) => item.score >= 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const typeDiff = (TYPE_ORDER.get(a.entry.type) ?? 99) - (TYPE_ORDER.get(b.entry.type) ?? 99);
      if (typeDiff !== 0) return typeDiff;
      return String(a.entry.title?.es ?? a.entry.title ?? "").localeCompare(
        String(b.entry.title?.es ?? b.entry.title ?? "")
      );
    });

  const start = Math.max(0, Number(offset) || 0);
  const count = Math.max(0, Number(limit) || 0);
  return {
    total: ranked.length,
    results: ranked.slice(start, start + count).map((item) => item.entry),
  };
}

export function getIndexEntry(index, type, id) {
  return (index ?? []).find((entry) => entry.type === type && entry.id === id) ?? null;
}

function makeEntry({ id, type, title, summary, body, ...rest }) {
  const bilingualTitle = normalizeTitle(title);
  const bilingualSummary = normalizeTitle(summary);
  const cleanRest = Object.fromEntries(
    Object.entries(rest).filter(([, value]) => value !== undefined)
  );
  return {
    id,
    type,
    title: bilingualTitle,
    summary: bilingualSummary,
    body: {
      es: collectText(body, "es"),
      en: collectText(body, "en"),
    },
    tags: Array.isArray(cleanRest.tags) ? cleanRest.tags.filter(Boolean) : [],
    ...cleanRest,
  };
}

function normalizeTitle(value) {
  if (typeof value === "string") return { es: value, en: value };
  if (value && typeof value === "object") {
    return {
      es: String(value.es ?? value.en ?? ""),
      en: String(value.en ?? value.es ?? ""),
    };
  }
  return { es: "", en: "" };
}

function collectText(value, lang, depth = 0) {
  if (depth > 8 || value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map((item) => collectText(item, lang, depth + 1)).join(" ");
  if (typeof value === "object") {
    if (typeof value[lang] === "string") return value[lang];
    return Object.values(value)
      .map((item) => collectText(item, lang, depth + 1))
      .join(" ");
  }
  return "";
}

function scoreEntry(entry, query, tokens) {
  const title = normalizeSearchText(entry.title?.es ?? entry.title ?? "");
  const titleEn = normalizeSearchText(entry.title?.en ?? entry.title ?? "");
  const body = normalizeSearchText(`${entry.body?.es ?? ""} ${entry.body?.en ?? ""}`);
  const tags = normalizeSearchText((entry.tags ?? []).join(" "));

  if (tokens.length === 0) return 0;
  let score = 0;
  for (const token of tokens) {
    let tokenScore = -1;
    if (title === token || titleEn === token) tokenScore = 70;
    else if (title.startsWith(token) || titleEn.startsWith(token)) tokenScore = 55;
    else if (title.includes(token) || titleEn.includes(token)) tokenScore = 45;
    else if (tags.includes(token)) tokenScore = 30;
    else if (body.includes(token)) tokenScore = 15;
    if (tokenScore < 0) return -1;
    score += tokenScore;
  }

  if (query && (title === query || titleEn === query)) score += 100;
  else if (query && (title.startsWith(query) || titleEn.startsWith(query))) score += 45;
  else if (query && (title.includes(query) || titleEn.includes(query))) score += 25;
  return score;
}
