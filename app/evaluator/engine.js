import { parseCss } from "../css/parser.js";
import { runCheck, CHECK_TYPES } from "./checks.js";
import { createEvaluationContext } from "./frame.js";
import { validateCheck } from "./schema.js";

const DOM_CHECKS = new Set([
  "computed",
  "layout",
  "a11y-focus",
  "contrast",
  "dom",
  "animation",
]);

/**
 * Evaluates one exercise. Source checks run against the parsed CSS; DOM checks
 * run in a hidden, script-less iframe. A failure in one requirement never
 * prevents the others from being reported.
 */
export async function evaluateExercise({ exercise, css = "", html = "", lang = "es" }) {
  if (!exercise) throw new Error("evaluateExercise requires an exercise");

  const ast = parseCss(css);
  const baseViewport = normalizeViewport(exercise.evaluation?.viewport);
  const contexts = new Map();
  const requirements = [];

  const env = {
    ast,
    css,
    html,
    lang,
    exercise,
    async getContext(viewport = baseViewport) {
      const normalized = normalizeViewport(viewport);
      const key = `${normalized.width}x${normalized.height}`;
      if (!contexts.has(key)) {
        contexts.set(
          key,
          await createEvaluationContext({
            html,
            css,
            lang,
            viewport: normalized,
            waitMs: exercise.evaluation?.waitMs ?? 0,
          })
        );
      }
      return contexts.get(key);
    },
    async runCheck(check, context) {
      return runCheck(check, env, context);
    },
  };

  try {
    for (const requirement of exercise.requirements ?? []) {
      const check = requirement.check;
      const result = await evaluateRequirement(requirement, check, env, baseViewport);
      requirements.push({
        id: requirement.id,
        label: requirement.label,
        why: requirement.why,
        hint: requirement.hint,
        weight: Number(requirement.weight ?? 1),
        ...result,
      });
    }
  } finally {
    for (const context of contexts.values()) {
      try {
        context.dispose();
      } catch {
        // Disposal is best effort.
      }
    }
  }

  const totalWeight = requirements.reduce((sum, item) => sum + item.weight, 0);
  const passedWeight = requirements
    .filter((item) => item.passed)
    .reduce((sum, item) => sum + item.weight, 0);
  const score = totalWeight ? Math.round((passedWeight / totalWeight) * 100) : 0;

  return {
    exerciseId: exercise.id,
    passed: requirements.length > 0 && requirements.every((item) => item.passed),
    score,
    requirements,
    diagnostics: ast.diagnostics,
    viewport: baseViewport,
    evaluatedAt: Date.now(),
  };
}

async function evaluateRequirement(requirement, check, env, baseViewport) {
  if (!check || !CHECK_TYPES.has(check.type)) {
    return {
      passed: false,
      reason: "unknown-check",
      params: { type: String(check?.type ?? "") },
    };
  }

  const viewport = check.viewport ? normalizeViewport(check.viewport) : baseViewport;
  let context = null;

  try {
    if (DOM_CHECKS.has(check.type)) {
      context = await env.getContext(viewport);
    }
    return await runCheck(check, env, context);
  } catch (error) {
    return {
      passed: false,
      reason: "eval-error",
      params: { message: String(error?.message ?? error) },
    };
  }
}

export function validateCheckDefinition(check) {
  const errors = validateCheck(check);
  return errors[0] ?? null;
}

function normalizeViewport(viewport) {
  const width = Number(viewport?.width);
  const height = Number(viewport?.height);
  return {
    width: Number.isFinite(width) ? Math.min(1920, Math.max(240, Math.round(width))) : 1024,
    height: Number.isFinite(height) ? Math.min(1400, Math.max(320, Math.round(height))) : 768,
  };
}
