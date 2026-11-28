/**
 * Content validator. Usage: node tools/validate-content.mjs
 * Also exported for unit tests.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateCheck } from "../app/evaluator/schema.js";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

const TARGETS = {
  modules: 28,
  lessons: 84,
  exercises: 224,
  challenges: 26,
  reference: 180,
};

export async function validateContent(root = ROOT) {
  const errors = [];
  const warnings = [];
  const stats = {
    modules: 0,
    lessons: 0,
    exercises: 0,
    challenges: 0,
    reference: 0,
  };

  let manifest;
  try {
    manifest = await readJson(path.join(root, "content/manifest.json"));
  } catch (error) {
    errors.push(`content/manifest.json: ${error.message}`);
    return { errors, warnings, stats };
  }

  if (manifest.schemaVersion !== 1) {
    errors.push("manifest: schemaVersion must be 1");
  }

  const modules = [];
  const lessons = [];
  const exercises = [];
  const challenges = [];
  const reference = [];

  for (const entry of manifest.modules ?? []) {
    const file = path.join(root, entry.file);
    let data;
    try {
      data = await readJson(file);
    } catch (error) {
      errors.push(`${entry.file}: ${error.message}`);
      continue;
    }
    if (!data.module) {
      errors.push(`${entry.file}: missing module`);
      continue;
    }
    validateModule(data.module, entry.file, errors);
    if (data.module.id !== entry.id) {
      errors.push(`${entry.file}: manifest id ${entry.id} does not match module id ${data.module.id}`);
    }
    modules.push(data.module);

    if (!Array.isArray(data.lessons)) {
      errors.push(`${entry.file}: lessons must be an array`);
      continue;
    }
    for (const lesson of data.lessons) {
      validateLesson(lesson, entry.file, errors);
      if (lesson.moduleId !== data.module.id) {
        errors.push(`${entry.file}: lesson ${lesson.id} has a different moduleId`);
      }
      lessons.push(lesson);
    }
  }

  for (const entry of manifest.exerciseFiles ?? []) {
    let data;
    try {
      data = await readJson(path.join(root, entry.file));
    } catch (error) {
      errors.push(`${entry.file}: ${error.message}`);
      continue;
    }
    if (!Array.isArray(data.exercises)) {
      errors.push(`${entry.file}: exercises must be an array`);
      continue;
    }
    for (const exercise of data.exercises) {
      validateExercise(exercise, entry.file, errors);
      exercises.push(exercise);
    }
  }

  for (const entry of manifest.challenges ?? []) {
    if (!entry?.file) {
      if (entry?.id) {
        validateChallenge(entry, "manifest.challenges", errors);
        challenges.push(entry);
      }
      continue;
    }
    let data;
    try {
      data = await readJson(path.join(root, entry.file));
    } catch (error) {
      errors.push(`${entry.file}: ${error.message}`);
      continue;
    }
    if (!Array.isArray(data.challenges)) {
      errors.push(`${entry.file}: challenges must be an array`);
      continue;
    }
    for (const challenge of data.challenges) {
      validateChallenge(challenge, entry.file, errors);
      challenges.push(challenge);
    }
  }

  for (const entry of manifest.reference ?? []) {
    if (entry?.file) {
      try {
        const data = await readJson(path.join(root, entry.file));
        if (!Array.isArray(data?.entries)) {
          errors.push(`${entry.file}: reference entries must be an array`);
          continue;
        }
        for (const referenceEntry of data.entries) {
          validateReferenceEntry(referenceEntry, entry.file, errors);
          reference.push(referenceEntry);
        }
      } catch (error) {
        errors.push(`${entry.file}: ${error.message}`);
      }
    } else if (entry?.id) {
      validateReferenceEntry(entry, "manifest.reference", errors);
      reference.push(entry);
    }
  }

  const allIds = new Set();

  for (const module of modules) {
    checkUnique(module.id, "module", allIds, errors);
  }
  for (const lesson of lessons) {
    checkUnique(lesson.id, "lesson", allIds, errors);
  }
  for (const exercise of exercises) {
    checkUnique(exercise.id, "exercise", allIds, errors);
  }
  for (const challenge of challenges) {
    checkUnique(challenge.id, "challenge", allIds, errors);
  }
  for (const entry of reference) {
    checkUnique(entry.id, "reference", allIds, errors);
  }

  const moduleIds = new Set(modules.map((module) => module.id));
  const lessonMap = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const exerciseIds = new Set(exercises.map((exercise) => exercise.id));

  for (const lesson of lessons) {
    if (!moduleIds.has(lesson.moduleId)) {
      errors.push(`lesson ${lesson.id}: unknown moduleId ${lesson.moduleId}`);
    }
    for (const exerciseId of lesson.exerciseIds ?? []) {
      if (!exerciseIds.has(exerciseId)) {
        errors.push(`lesson ${lesson.id}: unknown exerciseId ${exerciseId}`);
      }
    }
    for (const prerequisite of lesson.prerequisites ?? []) {
      if (!lessonMap.has(prerequisite)) {
        errors.push(`lesson ${lesson.id}: unknown prerequisite ${prerequisite}`);
      }
      if (prerequisite === lesson.id) {
        errors.push(`lesson ${lesson.id}: cannot require itself`);
      }
    }
    for (const related of lesson.relatedLessonIds ?? []) {
      if (!lessonMap.has(related)) {
        errors.push(`lesson ${lesson.id}: unknown relatedLessonId ${related}`);
      }
    }
  }

  for (const module of modules) {
    for (const prerequisite of module.prerequisites ?? []) {
      if (!moduleIds.has(prerequisite)) {
        errors.push(`module ${module.id}: unknown prerequisite ${prerequisite}`);
      }
    }
    const available = lessons.filter((lesson) => lesson.moduleId === module.id).length;
    if ((module.plannedLessons ?? 0) < available) {
      errors.push(
        `module ${module.id}: plannedLessons ${module.plannedLessons} is lower than available ${available}`
      );
    }
  }

  const referenceIds = new Set(reference.map((entry) => entry.id));
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  for (const entry of reference) {
    for (const related of entry.related ?? []) {
      if (!referenceIds.has(related)) {
        errors.push(`reference ${entry.id}: unknown related ${related}`);
      }
    }
    for (const lessonId of entry.lessons ?? []) {
      if (!lessonIds.has(lessonId)) {
        errors.push(`reference ${entry.id}: unknown lesson ${lessonId}`);
      }
    }
  }

  for (const exercise of exercises) {
    if (!moduleIds.has(exercise.moduleId)) {
      errors.push(`exercise ${exercise.id}: unknown moduleId ${exercise.moduleId}`);
    }
    if (!lessonMap.has(exercise.lessonId)) {
      errors.push(`exercise ${exercise.id}: unknown lessonId ${exercise.lessonId}`);
    }
    const lesson = lessonMap.get(exercise.lessonId);
    if (lesson && !(lesson.exerciseIds ?? []).includes(exercise.id)) {
      errors.push(`exercise ${exercise.id}: not listed in lesson ${lesson.id}`);
    }
    const starter = normalizeCode(exercise.css);
    const solution = normalizeCode(exercise.solution?.css);
    if (starter && solution && starter === solution) {
      errors.push(`exercise ${exercise.id}: starter CSS equals the solution`);
    }
    if (!solution) {
      errors.push(`exercise ${exercise.id}: missing CSS solution`);
    }
  }

  const challengeIds = new Set(challenges.map((challenge) => challenge.id));
  for (const challenge of challenges) {
    for (const prerequisite of challenge.prerequisites ?? []) {
      if (!challengeIds.has(prerequisite)) {
        errors.push(`challenge ${challenge.id}: unknown prerequisite ${prerequisite}`);
      }
      if (prerequisite === challenge.id) {
        errors.push(`challenge ${challenge.id}: cannot require itself`);
      }
    }
    for (const lessonId of challenge.relatedLessons ?? []) {
      if (!lessonMap.has(lessonId)) {
        errors.push(`challenge ${challenge.id}: unknown related lesson ${lessonId}`);
      }
    }
    const starterCss = normalizeCode(
      (challenge.files ?? []).find((file) => file.type === "css")?.content
    );
    const solutionCss = normalizeCode(challenge.solution?.css);
    if (starterCss && solutionCss && starterCss === solutionCss) {
      errors.push(`challenge ${challenge.id}: starter CSS equals the solution`);
    }
  }

  stats.modules = modules.length;
  stats.lessons = lessons.length;
  stats.exercises = exercises.length;
  stats.challenges = challenges.length;
  stats.reference = reference.length;

  for (const [key, target] of Object.entries(TARGETS)) {
    if (stats[key] < target) {
      warnings.push(
        `${key}: ${stats[key]} available; release target is ${target}. Expected during development.`
      );
    }
  }

  if (manifest.counts) {
    for (const key of ["modules", "lessons", "exercises", "challenges", "reference"]) {
      if (manifest.counts[key] !== stats[key]) {
        errors.push(
          `manifest counts.${key} is ${manifest.counts[key]} but content has ${stats[key]}`
        );
      }
    }
  }

  return { errors, warnings, stats, modules, lessons, exercises, challenges, reference };
}

function validateChallenge(challenge, file, errors) {
  const label = `${file}: challenge ${challenge?.id ?? "?"}`;
  const required = [
    "id",
    "order",
    "track",
    "title",
    "summary",
    "prompt",
    "difficulty",
    "estimatedMinutes",
    "relatedLessons",
    "checklist",
    "hints",
    "files",
    "requirements",
    "evaluation",
    "solution",
    "feedback",
  ];
  for (const field of required) {
    if (challenge[field] === undefined || challenge[field] === null) {
      errors.push(`${label}: ${field} is required`);
    }
  }
  if (!/^ch-\d{2}$/.test(String(challenge.id))) {
    errors.push(`${label}: id must match ch-NN`);
  }
  if (!Number.isInteger(challenge.order) || challenge.order < 1) {
    errors.push(`${label}: order must be a positive integer`);
  }
  if (!["short", "review", "multi", "project", "capstone"].includes(challenge.track)) {
    errors.push(`${label}: invalid track ${challenge.track}`);
  }
  if (!["beginner", "intermediate", "advanced"].includes(challenge.difficulty)) {
    errors.push(`${label}: invalid difficulty ${challenge.difficulty}`);
  }
  if (!Number.isFinite(Number(challenge.estimatedMinutes)) || Number(challenge.estimatedMinutes) <= 0) {
    errors.push(`${label}: estimatedMinutes must be positive`);
  }
  validateBilingual(challenge.title, `${label}.title`, errors);
  validateBilingual(challenge.summary, `${label}.summary`, errors);
  validateBilingual(challenge.prompt, `${label}.prompt`, errors);
  validateBilingual(challenge.feedback?.pass, `${label}.feedback.pass`, errors);
  validateBilingual(challenge.feedback?.fail, `${label}.feedback.fail`, errors);

  if (!Array.isArray(challenge.checklist) || challenge.checklist.length < 3) {
    errors.push(`${label}: needs at least three checklist items`);
  }
  validateBilingual(challenge.checklist, `${label}.checklist`, errors);
  if (!Array.isArray(challenge.hints) || challenge.hints.length < 2) {
    errors.push(`${label}: needs at least two hints`);
  }
  validateBilingual(challenge.hints, `${label}.hints`, errors);

  if (!Array.isArray(challenge.files) || challenge.files.length < 2) {
    errors.push(`${label}: needs HTML and CSS files`);
  }
  const fileTypes = new Set();
  for (const [index, item] of (challenge.files ?? []).entries()) {
    if (!item?.name || !["html", "css"].includes(item.type)) {
      errors.push(`${label}.files[${index}]: invalid file`);
      continue;
    }
    if (item.editable !== true) {
      errors.push(`${label}.files[${index}]: must be editable`);
    }
    if (typeof item.content !== "string" || !item.content.trim()) {
      errors.push(`${label}.files[${index}]: content is required`);
    }
    fileTypes.add(item.type);
    if (/(<script\b|\son[a-z]+\s*=)/i.test(item.content)) {
      errors.push(`${label}.files[${index}]: contains scripts or inline handlers`);
    }
    if (/(?:https?:)?\/\//i.test(item.content)) {
      errors.push(`${label}.files[${index}]: contains an external URL`);
    }
  }
  if (!fileTypes.has("html") || !fileTypes.has("css")) {
    errors.push(`${label}: files must include one HTML and one CSS file`);
  }

  if (!Array.isArray(challenge.requirements) || challenge.requirements.length < 4) {
    errors.push(`${label}: needs at least four requirements`);
  }
  const requirementIds = new Set();
  for (const [index, requirement] of (challenge.requirements ?? []).entries()) {
    if (!requirement.id) {
      errors.push(`${label}.requirements[${index}]: missing id`);
    } else if (requirementIds.has(requirement.id)) {
      errors.push(`${label}: duplicate requirement id ${requirement.id}`);
    } else {
      requirementIds.add(requirement.id);
    }
    validateBilingual(requirement.label, `${label}.${requirement.id}.label`, errors);
    validateBilingual(requirement.why, `${label}.${requirement.id}.why`, errors);
    validateBilingual(requirement.hint, `${label}.${requirement.id}.hint`, errors);
    errors.push(...validateCheck(requirement.check, `${label}.${requirement.id}`));
  }

  if (!challenge.evaluation?.viewport) {
    errors.push(`${label}: evaluation.viewport is required`);
  }
  if (typeof challenge.solution?.html !== "string" || !challenge.solution.html.trim()) {
    errors.push(`${label}: solution.html is required`);
  }
  if (typeof challenge.solution?.css !== "string" || !challenge.solution.css.trim()) {
    errors.push(`${label}: solution.css is required`);
  }
  for (const field of ["html", "css"]) {
    const value = String(challenge.solution?.[field] ?? "");
    if (/(<script\b|\son[a-z]+\s*=)/i.test(value)) {
      errors.push(`${label}.solution.${field}: contains scripts or inline handlers`);
    }
    if (/(?:https?:)?\/\//i.test(value)) {
      errors.push(`${label}.solution.${field}: contains an external URL`);
    }
  }
  if (!Array.isArray(challenge.relatedLessons) || challenge.relatedLessons.length === 0) {
    errors.push(`${label}: relatedLessons must be a non-empty array`);
  }
  if (!Array.isArray(challenge.prerequisites)) {
    errors.push(`${label}: prerequisites must be an array`);
  }
}

function validateReferenceEntry(entry, file, errors) {
  const required = ["id", "kind", "name", "syntax", "category", "status", "baseline", "purpose"];
  for (const field of required) {
    if (entry[field] === undefined || entry[field] === null || entry[field] === "") {
      errors.push(`${file}: reference.${field} is required (${entry.id ?? "?"})`);
    }
  }
  if (!/^ref-[a-z0-9-]+$/.test(String(entry.id))) {
    errors.push(`${file}: reference id ${entry.id} does not match ref-slug`);
  }
  if (!["property", "selector", "at-rule", "function", "unit", "concept"].includes(entry.kind)) {
    errors.push(`${file}: reference ${entry.id} has invalid kind ${entry.kind}`);
  }
  if (!["stable", "limited", "experimental", "deprecated", "obsolete"].includes(entry.status)) {
    errors.push(`${file}: reference ${entry.id} has invalid status ${entry.status}`);
  }
  if (!["widely-available", "newly-available", "limited-availability", "unknown"].includes(entry.baseline)) {
    errors.push(`${file}: reference ${entry.id} has invalid baseline ${entry.baseline}`);
  }
  validateBilingual(entry.purpose, `${file}: ${entry.id}.purpose`, errors);
  validateBilingual(entry.notes, `${file}: ${entry.id}.notes`, errors);
  validateBilingual(entry.a11y, `${file}: ${entry.id}.a11y`, errors);
  validateBilingual(entry.compat, `${file}: ${entry.id}.compat`, errors);
  if (!entry.example?.css || typeof entry.example.css !== "string") {
    errors.push(`${file}: reference ${entry.id} needs example.css`);
  }
  if (/(?:https?:)?\/\//i.test(`${entry.syntax ?? ""}\n${entry.example?.css ?? ""}\n${entry.example?.html ?? ""}`)) {
    errors.push(`${file}: reference ${entry.id} contains an external URL`);
  }
  for (const [index, value] of (entry.values ?? []).entries()) {
    if (!value?.value) errors.push(`${file}: ${entry.id}.values[${index}] needs a value`);
    validateBilingual(value?.note, `${file}: ${entry.id}.values[${index}].note`, errors);
  }
  for (const [index, lesson] of (entry.lessons ?? []).entries()) {
    if (!/^m\d{2}-l\d{2}$/.test(String(lesson))) {
      errors.push(`${file}: ${entry.id}.lessons[${index}] has invalid lesson id ${lesson}`);
    }
  }
}

function validateModule(module, file, errors) {
  for (const field of ["id", "order", "title", "summary", "level", "estimatedMinutes"]) {
    if (module[field] === undefined || module[field] === null || module[field] === "") {
      errors.push(`${file}: module.${field} is required`);
    }
  }
  if (!["beginner", "intermediate", "advanced"].includes(module.level)) {
    errors.push(`${file}: module.level is invalid`);
  }
  validateBilingual(module.title, `${file}: module.title`, errors);
  validateBilingual(module.summary, `${file}: module.summary`, errors);
}

function validateLesson(lesson, file, errors) {
  for (const field of ["id", "moduleId", "order", "title", "dek", "estimatedMinutes", "sections"]) {
    if (lesson[field] === undefined || lesson[field] === null || lesson[field] === "") {
      errors.push(`${file}: lesson.${field} is required (${lesson.id ?? "?"})`);
    }
  }
  if (!/^m\d{2}-l\d{2}$/.test(String(lesson.id))) {
    errors.push(`${file}: lesson id ${lesson.id} does not match mNN-lNN`);
  }
  validateBilingual(lesson.title, `${file}: ${lesson.id}.title`, errors);
  validateBilingual(lesson.dek, `${file}: ${lesson.id}.dek`, errors);
  if (!Array.isArray(lesson.objectives) || lesson.objectives.length < 2) {
    errors.push(`${file}: ${lesson.id} needs at least two objectives`);
  }
  for (const [index, objective] of (lesson.objectives ?? []).entries()) {
    validateBilingual(objective, `${file}: ${lesson.id}.objectives[${index}]`, errors);
  }
  if (!Array.isArray(lesson.sections) || lesson.sections.length < 4) {
    errors.push(`${file}: ${lesson.id} needs at least four sections`);
  }
  for (const [index, section] of (lesson.sections ?? []).entries()) {
    validateSection(section, `${file}: ${lesson.id}.sections[${index}]`, errors);
  }
}

function validateSection(section, label, errors) {
  const type = section?.type;
  const known = new Set([
    "text",
    "code",
    "demo",
    "figure",
    "callout",
    "comparison",
    "mistakes",
    "check",
    "summary",
    "steps",
    "table",
    "try",
  ]);
  if (!known.has(type)) {
    errors.push(`${label}: unknown section type ${type}`);
    return;
  }

  if (type === "text") validateBilingual(section.body, `${label}.body`, errors);
  if (type === "code") {
    if (!section.code) errors.push(`${label}: code is required`);
  }
  if (type === "demo") {
    if (!section.html) errors.push(`${label}: demo html is required`);
    if (!section.variants?.length && !section.css) {
      errors.push(`${label}: demo needs variants or css`);
    }
    for (const [index, variant] of (section.variants ?? []).entries()) {
      validateBilingual(variant.label, `${label}.variants[${index}].label`, errors);
    }
  }
  if (type === "figure") {
    if (!section.src) errors.push(`${label}: figure src is required`);
    validateBilingual(section.alt, `${label}.alt`, errors);
  }
  if (type === "callout") {
    validateBilingual(section.body, `${label}.body`, errors);
    if (section.title) validateBilingual(section.title, `${label}.title`, errors);
  }
  if (type === "comparison") {
    for (const side of ["bad", "good"]) {
      if (!section[side]?.code) errors.push(`${label}.${side}.code is required`);
      validateBilingual(section[side]?.label, `${label}.${side}.label`, errors);
    }
  }
  if (type === "mistakes") {
    if (!section.items?.length) errors.push(`${label}: mistakes items are required`);
    for (const [index, item] of (section.items ?? []).entries()) {
      validateBilingual(item.title, `${label}.items[${index}].title`, errors);
      validateBilingual(item.body, `${label}.items[${index}].body`, errors);
    }
  }
  if (type === "steps") {
    if (!section.items?.length) errors.push(`${label}: steps items are required`);
    for (const [index, item] of (section.items ?? []).entries()) {
      validateBilingual(item.title, `${label}.items[${index}].title`, errors);
      validateBilingual(item.body, `${label}.items[${index}].body`, errors);
    }
    if (section.title) validateBilingual(section.title, `${label}.title`, errors);
  }
  if (type === "table") {
    if (!section.headers?.length) errors.push(`${label}: table headers are required`);
    if (!section.rows?.length) errors.push(`${label}: table rows are required`);
    for (const [index, header] of (section.headers ?? []).entries()) {
      validateBilingual(header, `${label}.headers[${index}]`, errors);
    }
    for (const [rowIndex, row] of (section.rows ?? []).entries()) {
      if (row.length !== (section.headers?.length ?? 0)) {
        errors.push(`${label}.rows[${rowIndex}]: column count does not match headers`);
      }
      for (const [cellIndex, cell] of row.entries()) {
        validateBilingual(cell, `${label}.rows[${rowIndex}][${cellIndex}]`, errors);
      }
    }
    if (section.title) validateBilingual(section.title, `${label}.title`, errors);
    if (section.caption) validateBilingual(section.caption, `${label}.caption`, errors);
  }
  if (type === "check") {
    validateBilingual(section.question, `${label}.question`, errors);    if (!Array.isArray(section.options) || section.options.length < 2) {
      errors.push(`${label}: at least two options are required`);
    }
    for (const [index, option] of (section.options ?? []).entries()) {
      validateBilingual(option, `${label}.options[${index}]`, errors);
    }
    if (!Number.isInteger(section.answer) || section.answer < 0 || section.answer >= (section.options?.length ?? 0)) {
      errors.push(`${label}: answer index is invalid`);
    }
    validateBilingual(section.explanation, `${label}.explanation`, errors);
  }
  if (type === "summary") {
    if (!section.items?.length) errors.push(`${label}: summary items are required`);
    for (const [index, item] of (section.items ?? []).entries()) {
      validateBilingual(item, `${label}.items[${index}]`, errors);
    }
  }
}

function validateExercise(exercise, file, errors) {
  const required = [
    "id",
    "moduleId",
    "lessonId",
    "family",
    "difficulty",
    "title",
    "prompt",
    "instructions",
    "html",
    "css",
    "requirements",
    "hints",
    "feedback",
    "solution",
  ];
  for (const field of required) {
    if (exercise[field] === undefined || exercise[field] === null) {
      errors.push(`${file}: exercise.${field} is required (${exercise.id ?? "?"})`);
    }
  }
  if (!/^ex-m\d{2}-l\d{2}-\d{2}$/.test(String(exercise.id))) {
    errors.push(`${file}: exercise id ${exercise.id} does not match ex-mNN-lNN-NN`);
  }
  if (!["beginner", "intermediate", "advanced"].includes(exercise.difficulty)) {
    errors.push(`${file}: exercise ${exercise.id} difficulty is invalid`);
  }
  validateBilingual(exercise.title, `${file}: ${exercise.id}.title`, errors);
  validateBilingual(exercise.prompt, `${file}: ${exercise.id}.prompt`, errors);
  validateBilingual(exercise.instructions, `${file}: ${exercise.id}.instructions`, errors);
  validateBilingual(exercise.feedback?.pass, `${file}: ${exercise.id}.feedback.pass`, errors);
  validateBilingual(exercise.feedback?.fail, `${file}: ${exercise.id}.feedback.fail`, errors);

  if (!Array.isArray(exercise.requirements) || exercise.requirements.length < 4) {
    errors.push(`${file}: exercise ${exercise.id} needs at least four requirements`);
  }
  const requirementIds = new Set();
  for (const [index, requirement] of (exercise.requirements ?? []).entries()) {
    if (!requirement.id) {
      errors.push(`${file}: ${exercise.id}.requirements[${index}] has no id`);
    } else if (requirementIds.has(requirement.id)) {
      errors.push(`${file}: ${exercise.id} has a duplicate requirement id ${requirement.id}`);
    } else {
      requirementIds.add(requirement.id);
    }
    validateBilingual(requirement.label, `${file}: ${exercise.id}.${requirement.id}.label`, errors);
    validateBilingual(requirement.why, `${file}: ${exercise.id}.${requirement.id}.why`, errors);
    validateBilingual(requirement.hint, `${file}: ${exercise.id}.${requirement.id}.hint`, errors);
    errors.push(
      ...validateCheck(
        requirement.check,
        `${file}: ${exercise.id}.${requirement.id}`
      )
    );
  }

  if (!Array.isArray(exercise.hints) || exercise.hints.length < 2) {
    errors.push(`${file}: exercise ${exercise.id} needs at least two hints`);
  }
  for (const [index, hint] of (exercise.hints ?? []).entries()) {
    validateBilingual(hint, `${file}: ${exercise.id}.hints[${index}]`, errors);
  }

  validateBilingual(exercise.solution?.css ? { es: exercise.solution.css, en: exercise.solution.css } : null, `${file}: solution`, errors);

  for (const field of ["html", "css"]) {
    const value = String(exercise[field] ?? "");
    if (/(<script\b|\son[a-z]+\s*=)/i.test(value)) {
      errors.push(`${file}: exercise ${exercise.id}.${field} contains scripts or inline handlers`);
    }
    if (/(?:https?:)?\/\//i.test(value)) {
      errors.push(`${file}: exercise ${exercise.id}.${field} contains an external URL`);
    }
  }

  if (!exercise.evaluation?.viewport) {
    errors.push(`${file}: exercise ${exercise.id} has no evaluation viewport`);
  }
}

function validateBilingual(value, label, errors) {
  if (value === null || value === undefined) return;

  if (Array.isArray(value)) {
    for (const [index, item] of value.entries()) {
      validateBilingual(item, `${label}[${index}]`, errors);
    }
    return;
  }

  if (typeof value === "object") {
    const hasEs = Object.prototype.hasOwnProperty.call(value, "es");
    const hasEn = Object.prototype.hasOwnProperty.call(value, "en");
    if (hasEs || hasEn) {
      if (!hasEs || !hasEn) {
        errors.push(`${label}: bilingual field needs both es and en`);
        return;
      }
      const es = value.es;
      const en = value.en;
      if (typeof es === "string" || typeof en === "string") {
        if (typeof es !== "string" || !es.trim()) errors.push(`${label}.es is empty`);
        if (typeof en !== "string" || !en.trim()) errors.push(`${label}.en is empty`);
        return;
      }
      if (Array.isArray(es) || Array.isArray(en)) {
        if (!Array.isArray(es) || !Array.isArray(en)) {
          errors.push(`${label}: es and en must both be arrays`);
          return;
        }
        if (es.length !== en.length) {
          errors.push(`${label}: es has ${es.length} items but en has ${en.length}`);
        }
        validateBilingual(es, `${label}.es`, errors);
        validateBilingual(en, `${label}.en`, errors);
        return;
      }
      validateBilingual(es, `${label}.es`, errors);
      validateBilingual(en, `${label}.en`, errors);
      return;
    }

    for (const [key, child] of Object.entries(value)) {
      validateBilingual(child, `${label}.${key}`, errors);
    }
  }
}

function checkUnique(id, kind, set, errors) {
  if (!id) {
    errors.push(`${kind}: missing id`);
    return;
  }
  if (set.has(id)) errors.push(`${kind}: duplicate id ${id}`);
  set.add(id);
}

function normalizeCode(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .trim();
}

async function readJson(file) {
  const text = await fs.readFile(file, "utf8");
  return JSON.parse(text);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await validateContent();
  if (result.errors.length) {
    console.error(`Content validation failed with ${result.errors.length} error(s):`);
    for (const error of result.errors) console.error(`  - ${error}`);
    process.exitCode = 1;
  } else {
    console.log("Content validation passed.");
  }
  for (const warning of result.warnings) console.log(`  warning: ${warning}`);
  console.log(
    `  modules: ${result.stats.modules}, lessons: ${result.stats.lessons}, exercises: ${result.stats.exercises}, challenges: ${result.stats.challenges}, reference: ${result.stats.reference}`
  );
}
