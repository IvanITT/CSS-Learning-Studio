import { CHECK_TYPES } from "./checks.js";

/**
 * Declarative schema for every check type. Used by tools/validate-content and
 * by tests. Returns an array of human-readable errors.
 */
export function validateCheck(check, path = "check") {
  const errors = [];
  if (!check || typeof check !== "object" || Array.isArray(check)) {
    return [`${path}: check must be an object`];
  }

  const type = check.type;
  if (!CHECK_TYPES.has(type)) {
    return [`${path}: unknown check type ${type}`];
  }

  const requireString = (field) => {
    if (typeof check[field] !== "string" || !check[field].trim()) {
      errors.push(`${path}.${field} must be a non-empty string`);
    }
  };
  const optionalString = (field) => {
    if (check[field] !== undefined && typeof check[field] !== "string") {
      errors.push(`${path}.${field} must be a string when present`);
    }
  };

  switch (type) {
    case "syntax":
      break;
    case "rule":
      requireString("selector");
      requireString("property");
      if (check.important !== undefined && typeof check.important !== "boolean") {
        errors.push(`${path}.important must be boolean`);
      }
      break;
    case "computed":
      requireString("selector");
      requireString("property");
      if (!Object.prototype.hasOwnProperty.call(check, "equals")) {
        errors.push(`${path}.equals is required`);
      }
      break;
    case "layout": {
      requireString("selector");
      const metrics = new Set([
        "same-row",
        "same-column",
        "ordered-row",
        "ordered-column",
        "gap",
        "wrap",
        "width",
        "height",
        "center",
      ]);
      if (!metrics.has(check.metric)) {
        errors.push(`${path}.metric must be one of ${[...metrics].join(", ")}`);
      }
      if (check.tolerance !== undefined && !Number.isFinite(Number(check.tolerance))) {
        errors.push(`${path}.tolerance must be numeric`);
      }
      break;
    }
    case "responsive":
      if (!Array.isArray(check.viewports) || check.viewports.length === 0) {
        errors.push(`${path}.viewports must be a non-empty array`);
      } else {
        check.viewports.forEach((viewport, viewportIndex) => {
          const viewportPath = `${path}.viewports[${viewportIndex}]`;
          if (!Number.isFinite(Number(viewport.width)) || !Number.isFinite(Number(viewport.height))) {
            errors.push(`${viewportPath}: width and height must be numeric`);
          }
          if (!Array.isArray(viewport.checks) || viewport.checks.length === 0) {
            errors.push(`${viewportPath}.checks must be a non-empty array`);
          } else {
            viewport.checks.forEach((subcheck, checkIndex) => {
              errors.push(...validateCheck(subcheck, `${viewportPath}.checks[${checkIndex}]`));
            });
          }
        });
      }
      break;
    case "at-rule":
      requireString("name");
      optionalString("condition");
      break;
    case "custom-property":
      requireString("name");
      if (typeof check.name === "string" && !check.name.startsWith("--")) {
        errors.push(`${path}.name must start with --`);
      }
      optionalString("usedBy");
      break;
    case "selector-usage":
      requireString("selector");
      if (check.present !== undefined && typeof check.present !== "boolean") {
        errors.push(`${path}.present must be boolean`);
      }
      break;
    case "prohibited":
      if (!check.property && !check.selector && check.important !== true) {
        errors.push(`${path}: prohibited needs property, selector, or important: true`);
      }
      break;
    case "important":
      if (check.expected !== undefined && typeof check.expected !== "boolean") {
        errors.push(`${path}.expected must be boolean`);
      }
      break;
    case "function-usage":
      requireString("name");
      break;
    case "unit-usage":
      requireString("unit");
      break;
    case "animation":
      requireString("selector");
      requireString("property");
      if (!Object.prototype.hasOwnProperty.call(check, "equals")) {
        errors.push(`${path}.equals is required`);
      }
      optionalString("keyframes");
      break;
    case "a11y-focus":
      requireString("selector");
      if (check.property !== undefined && check.equals === undefined) {
        errors.push(`${path}.equals is required when property is present`);
      }
      break;
    case "contrast":
      requireString("selector");
      if (check.min !== undefined) {
        const min = Number(check.min);
        if (!Number.isFinite(min) || min < 1 || min > 21) {
          errors.push(`${path}.min must be between 1 and 21`);
        }
      }
      break;
    case "dom":
      requireString("selector");
      if (check.count !== undefined && (!Number.isInteger(check.count) || check.count < 0)) {
        errors.push(`${path}.count must be a non-negative integer`);
      }
      if (check.exists !== undefined && typeof check.exists !== "boolean") {
        errors.push(`${path}.exists must be boolean`);
      }
      break;
    case "resources":
      if (check.allowData !== undefined && typeof check.allowData !== "boolean") {
        errors.push(`${path}.allowData must be boolean`);
      }
      break;
    default:
      break;
  }

  return errors;
}
