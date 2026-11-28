/**
 * Value normalization used by evaluation.
 *
 * - Colors are compared in sRGB, including hex, rgb(), hsl(), oklch(), and
 *   color(srgb ...). Unsupported color functions return null and fall back to
 *   a conservative string comparison.
 * - Lengths are converted to px with a 16px root and an optional font size.
 * - Keywords compare case-insensitively with collapsed whitespace.
 */

const NAMED_COLORS = {
  transparent: [0, 0, 0, 0],
  black: [0, 0, 0, 1],
  white: [255, 255, 255, 1],
  red: [255, 0, 0, 1],
  green: [0, 128, 0, 1],
  lime: [0, 255, 0, 1],
  blue: [0, 0, 255, 1],
  navy: [0, 0, 128, 1],
  teal: [0, 128, 128, 1],
  aqua: [0, 255, 255, 1],
  cyan: [0, 255, 255, 1],
  yellow: [255, 255, 0, 1],
  olive: [128, 128, 0, 1],
  orange: [255, 165, 0, 1],
  purple: [128, 0, 128, 1],
  fuchsia: [255, 0, 255, 1],
  magenta: [255, 0, 255, 1],
  maroon: [128, 0, 0, 1],
  silver: [192, 192, 192, 1],
  gray: [128, 128, 128, 1],
  grey: [128, 128, 128, 1],
  rebeccapurple: [102, 51, 153, 1],
  aliceblue: [240, 248, 255, 1],
  antiquewhite: [250, 235, 215, 1],
  beige: [245, 245, 220, 1],
  bisque: [255, 228, 196, 1],
  coral: [255, 127, 80, 1],
  crimson: [220, 20, 60, 1],
  darkcyan: [0, 139, 139, 1],
  darkgreen: [0, 100, 0, 1],
  darkred: [139, 0, 0, 1],
  darkorange: [255, 140, 0, 1],
  gold: [255, 215, 0, 1],
  indigo: [75, 0, 130, 1],
  khaki: [240, 230, 140, 1],
  lavender: [230, 230, 250, 1],
  lightblue: [173, 216, 230, 1],
  lightgray: [211, 211, 211, 1],
  lightgrey: [211, 211, 211, 1],
  midnightblue: [25, 25, 112, 1],
  pink: [255, 192, 203, 1],
  plum: [221, 160, 221, 1],
  salmon: [250, 128, 114, 1],
  seashell: [255, 245, 238, 1],
  skyblue: [135, 206, 235, 1],
  tan: [210, 180, 140, 1],
  tomato: [255, 99, 71, 1],
  turquoise: [64, 224, 208, 1],
  violet: [238, 130, 238, 1],
  wheat: [245, 222, 179, 1],
};

const LENGTH_FACTORS = {
  px: 1,
  pt: 96 / 72,
  pc: 16,
  in: 96,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
  q: 96 / 101.6,
};

const COLOR_FUNCTION = /^(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\(/i;

export function normalizeValue(value) {
  return String(value ?? "")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function parseLength(value, { root = 16, fontSize = 16, percentBase = null } = {}) {
  const normalized = normalizeValue(value);
  if (!normalized) return null;

  const match = normalized.match(/^(-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)([a-z%]*)$/);
  if (!match) return null;

  const number = Number(match[1]);
  const unit = match[2] || "";

  if (unit === "") return number === 0 ? 0 : null;
  if (unit === "rem") return number * root;
  if (unit === "em") return number * fontSize;
  if (unit === "%") return percentBase === null ? null : (number / 100) * percentBase;
  if (unit in LENGTH_FACTORS) return number * LENGTH_FACTORS[unit];
  return null;
}

export function parseNumber(value) {
  const match = normalizeValue(value).match(/^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/);
  return match ? Number(match[0]) : null;
}

export function parseColor(value) {
  const input = String(value ?? "").trim().toLowerCase();
  if (!input) return null;

  if (NAMED_COLORS[input]) {
    const [r, g, b, a] = NAMED_COLORS[input];
    return { r, g, b, a };
  }

  if (input.startsWith("#")) return parseHex(input);

  if (input.startsWith("rgb(") || input.startsWith("rgba(")) {
    return parseRgbFunction(input);
  }

  if (input.startsWith("hsl(") || input.startsWith("hsla(")) {
    return parseHslFunction(input);
  }

  if (input.startsWith("oklch(")) {
    return parseOklch(input);
  }

  if (input.startsWith("oklab(")) {
    return parseOklab(input);
  }

  if (input.startsWith("color(srgb")) {
    return parseSrgbFunction(input);
  }

  return null;
}

export function colorsEqual(a, b, tolerance = 1.5) {
  const left = parseColor(a);
  const right = parseColor(b);
  if (!left || !right) return false;
  return (
    Math.abs(left.r - right.r) <= tolerance &&
    Math.abs(left.g - right.g) <= tolerance &&
    Math.abs(left.b - right.b) <= tolerance &&
    Math.abs(left.a - right.a) <= 0.02
  );
}

export function isColorLike(value) {
  const normalized = normalizeValue(value);
  return normalized.startsWith("#") || COLOR_FUNCTION.test(normalized) || normalized in NAMED_COLORS;
}

/**
 * Compares a computed or source value against an expected value descriptor.
 *
 * Expected forms:
 *   "flex"                          exact keyword / equivalent length / color
 *   { px: 32, tolerance: 1 }        length in px
 *   { number: 1.6, tolerance: 0.01 } numeric value
 *   { kind: "contains", value: "x" }
 *   { kind: "regex", value: "..." }
 *   { kind: "function", name: "clamp" }
 *   { kind: "color", value: "#0f766e" }
 *   { kind: "important" }           handled by the rule check
 */
export function matchValue(actual, expected, options = {}) {
  if (expected === null || expected === undefined) {
    return String(actual ?? "").trim() !== "";
  }

  const raw = String(actual ?? "").trim();
  if (!raw) return false;

  if (typeof expected === "string") {
    if (isColorLike(expected) && isColorLike(raw)) {
      return colorsEqual(raw, expected);
    }

    const actualLength = parseLength(raw, options);
    const expectedLength = parseLength(expected, options);
    if (actualLength !== null && expectedLength !== null) {
      return Math.abs(actualLength - expectedLength) <= 0.75;
    }

    return normalizeValue(raw) === normalizeValue(expected);
  }

  if (typeof expected === "number") {
    const number = parseNumber(raw);
    return number !== null && Math.abs(number - expected) <= 0.01;
  }

  if (typeof expected === "object") {
    if ("px" in expected) {
      const length = parseLength(raw, options);
      return (
        length !== null &&
        Math.abs(length - Number(expected.px)) <= Number(expected.tolerance ?? 0.75)
      );
    }

    if ("number" in expected) {
      const number = parseNumber(raw);
      return (
        number !== null &&
        Math.abs(number - Number(expected.number)) <= Number(expected.tolerance ?? 0.01)
      );
    }

    const kind = expected.kind;
    if (kind === "contains") {
      return normalizeValue(raw).includes(normalizeValue(expected.value));
    }
    if (kind === "regex") {
      try {
        return new RegExp(expected.value, expected.flags ?? "i").test(raw);
      } catch {
        return false;
      }
    }
    if (kind === "function") {
      return hasFunction(raw, expected.name);
    }
    if (kind === "color") {
      return colorsEqual(raw, expected.value);
    }
    if (kind === "keyword") {
      return normalizeValue(raw) === normalizeValue(expected.value);
    }
    if (kind === "not") {
      return !matchValue(raw, expected.value, options);
    }
    if (kind === "any") {
      return raw !== "";
    }
    if (kind === "list") {
      const actualParts = splitTopLevel(raw).map(normalizeValue);
      const expectedParts = (expected.value ?? []).map(normalizeValue);
      return (
        actualParts.length === expectedParts.length &&
        expectedParts.every((part, index) => actualParts[index] === part)
      );
    }
  }

  return false;
}

export function hasFunction(value, name) {
  try {
    return new RegExp(`(^|[^a-z-])${name}\\s*\\(`, "i").test(String(value));
  } catch {
    return false;
  }
}

export function formatPx(number) {
  return `${Math.round(number * 100) / 100}px`;
}

export function splitTopLevel(value) {
  const parts = [];
  let current = "";
  let parentheses = 0;
  let brackets = 0;
  let quote = null;

  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];

    if (quote) {
      current += char;
      if (char === "\\" && i + 1 < value.length) {
        current += value[i + 1];
        i += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }

    if (char === "(") parentheses += 1;
    if (char === ")") parentheses = Math.max(0, parentheses - 1);
    if (char === "[") brackets += 1;
    if (char === "]") brackets = Math.max(0, brackets - 1);

    if (char === "," && parentheses === 0 && brackets === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseHex(value) {
  const hex = value.slice(1);
  if (![3, 4, 6, 8].includes(hex.length) || !/^[0-9a-f]+$/i.test(hex)) return null;

  const full =
    hex.length <= 4
      ? [...hex].map((char) => char + char).join("")
      : hex;

  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const a = full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, a };
}

function parseRgbFunction(value) {
  const body = value.slice(value.indexOf("(") + 1, value.lastIndexOf(")"));
  const [channelsPart, alphaPart] = body.split(/\s*\/\s*/);
  let channels;
  if (channelsPart.includes(",")) {
    channels = channelsPart.split(/\s*,\s*/);
  } else {
    channels = channelsPart.trim().split(/\s+/);
  }
  if (channels.length < 3) return null;

  const channel = (input) => {
    const normalized = input.trim();
    if (normalized.endsWith("%")) {
      return (parseFloat(normalized) / 100) * 255;
    }
    return parseFloat(normalized);
  };

  const r = channel(channels[0]);
  const g = channel(channels[1]);
  const b = channel(channels[2]);

  const alphaInput = alphaPart ?? channels[3];
  const a = alphaInput === undefined ? 1 : parseAlpha(alphaInput);

  if ([r, g, b, a].some((item) => Number.isNaN(item))) return null;
  return { r, g, b, a };
}

function parseHslFunction(value) {
  const body = value.slice(value.indexOf("(") + 1, value.lastIndexOf(")"));
  const [mainPart, alphaPart] = body.split(/\s*\/\s*/);
  const parts = mainPart.includes(",")
    ? mainPart.split(/\s*,\s*/)
    : mainPart.trim().split(/\s+/);
  if (parts.length < 3) return null;

  const hue = parseHue(parts[0]);
  const saturation = parsePercent(parts[1]);
  const lightness = parsePercent(parts[2]);
  const alphaInput = alphaPart ?? parts[3];
  const alpha = alphaInput === undefined ? 1 : parseAlpha(alphaInput);

  if ([hue, saturation, lightness, alpha].some((item) => Number.isNaN(item))) return null;
  const [r, g, b] = hslToRgb(hue, saturation, lightness);
  return { r, g, b, a: alpha };
}

function parseOklch(value) {
  const body = value.slice(value.indexOf("(") + 1, value.lastIndexOf(")"));
  const [mainPart, alphaPart] = body.split(/\s*\/\s*/);
  const parts = mainPart.trim().split(/\s+/);
  if (parts.length < 3) return null;

  const lightness = parts[0].endsWith("%") ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
  const chroma = parseFloat(parts[1]);
  const hue = parseHue(parts[2]);
  const alpha = alphaPart === undefined ? 1 : parseAlpha(alphaPart);

  if ([lightness, chroma, hue, alpha].some((item) => Number.isNaN(item))) return null;
  return oklabToSrgb(lightness, chroma * Math.cos((hue * Math.PI) / 180), chroma * Math.sin((hue * Math.PI) / 180), alpha);
}

function parseOklab(value) {
  const body = value.slice(value.indexOf("(") + 1, value.lastIndexOf(")"));
  const [mainPart, alphaPart] = body.split(/\s*\/\s*/);
  const parts = mainPart.trim().split(/\s+/);
  if (parts.length < 3) return null;

  const lightness = parts[0].endsWith("%") ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
  const a = parseFloat(parts[1]);
  const b = parseFloat(parts[2]);
  const alpha = alphaPart === undefined ? 1 : parseAlpha(alphaPart);

  if ([lightness, a, b, alpha].some((item) => Number.isNaN(item))) return null;
  return oklabToSrgb(lightness, a, b, alpha);
}

function parseSrgbFunction(value) {
  const body = value.slice(value.indexOf("(") + 1, value.lastIndexOf(")"));
  const [mainPart, alphaPart] = body.split(/\s*\/\s*/);
  const parts = mainPart.trim().split(/\s+/);
  if (parts.length < 3) return null;

  const channel = (input) =>
    input.endsWith("%") ? (parseFloat(input) / 100) * 255 : parseFloat(input) * 255;

  const r = channel(parts[0]);
  const g = channel(parts[1]);
  const b = channel(parts[2]);
  const a = alphaPart === undefined ? 1 : parseAlpha(alphaPart);

  if ([r, g, b, a].some((item) => Number.isNaN(item))) return null;
  return { r, g, b, a };
}

function parseHue(value) {
  const input = value.trim().toLowerCase();
  if (input.endsWith("deg")) return parseFloat(input);
  if (input.endsWith("rad")) return (parseFloat(input) * 180) / Math.PI;
  if (input.endsWith("turn")) return parseFloat(input) * 360;
  if (input.endsWith("grad")) return parseFloat(input) * 0.9;
  return parseFloat(input);
}

function parsePercent(value) {
  const input = value.trim();
  const number = parseFloat(input);
  if (Number.isNaN(number)) return Number.NaN;
  return input.endsWith("%") ? number / 100 : number;
}

function parseAlpha(value) {
  const input = String(value).trim();
  const number = parseFloat(input);
  if (Number.isNaN(number)) return Number.NaN;
  if (input.endsWith("%")) return number / 100;
  return number;
}

function hslToRgb(hue, saturation, lightness) {
  const h = ((hue % 360) + 360) % 360;
  const s = Math.min(1, Math.max(0, saturation));
  const l = Math.min(1, Math.max(0, lightness));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let rgb;
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];

  return rgb.map((channel) => (channel + m) * 255);
}

function oklabToSrgb(lightness, a, b, alpha) {
  const l_ = lightness + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = lightness - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = lightness - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;

  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];

  const [r, g, blue] = linear.map((channel) =>
    channel <= 0.0031308
      ? 12.92 * channel
      : 1.055 * Math.pow(Math.max(channel, 0), 1 / 2.4) - 0.055
  );

  return {
    r: clampChannel(r * 255),
    g: clampChannel(g * 255),
    b: clampChannel(blue * 255),
    a: alpha,
  };
}

function clampChannel(value) {
  return Math.min(255, Math.max(0, value));
}
