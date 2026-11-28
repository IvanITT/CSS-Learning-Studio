/**
 * Contrast audit for key text/background token pairs. Target: WCAG AA (4.5:1
 * for normal text; 3:1 for large text/UI is not enough for the pairs below).
 */

const PAIRS = [
  // Light theme
  ["light ink / surface", "#1b1a16", "#fffdf8"],
  ["light ink / bg", "#1b1a16", "#f4f0e6"],
  ["light ink-soft / surface", "#413e36", "#fffdf8"],
  ["light muted / surface", "#6d6759", "#fffdf8"],
  ["light muted-2 / surface", "#6a6355", "#fffdf8"],
  ["light accent / surface", "#0f766e", "#fffdf8"],
  ["light accent / accent-soft", "#0f766e", "#d8f1ec"],
  ["light accent-ink / accent", "#ffffff", "#0b5f59"],
  ["light ok / ok-soft", "#157347", "#dff3e7"],
  ["light warn / warn-soft", "#9a5b00", "#fbeecd"],
  ["light danger / danger-soft", "#b42318", "#fbe4e1"],

  // Dark theme
  ["dark ink / surface", "#f4efe3", "#1a1b16"],
  ["dark ink / bg", "#f4efe3", "#12130f"],
  ["dark ink-soft / surface", "#d8d3c6", "#1a1b16"],
  ["dark muted / surface", "#aaa494", "#1a1b16"],
  ["dark muted-2 / surface", "#8d8778", "#1a1b16"],
  ["dark accent / surface", "#5eead4", "#1a1b16"],
  ["dark accent / accent-soft", "#5eead4", "#123a35"],
  ["dark accent-ink / accent", "#062a26", "#5eead4"],
  ["dark ok / ok-soft", "#6ee7b7", "#12352a"],
  ["dark warn / warn-soft", "#fcd34d", "#3a3219"],
  ["dark danger / danger-soft", "#fca5a5", "#3d1f1c"],

  // Editor (dark)
  ["editor text / bg", "#d8dde6", "#14161b"],
  ["editor comment / bg", "#7d8a7a", "#14161b"],
  ["editor property / bg", "#9cdcfe", "#14161b"],
  ["editor value / bg", "#ce9178", "#14161b"],
  ["editor selector / bg", "#d7ba7d", "#14161b"],
  ["editor number / bg", "#b5cea8", "#14161b"],
  ["editor punctuation / bg", "#8b95a5", "#14161b"],
];

const failures = [];

for (const [label, foreground, background] of PAIRS) {
  const ratio = contrast(foreground, background);
  const pass = ratio >= 4.5;
  const line = `${pass ? "PASS" : "FAIL"}  ${ratio.toFixed(2)}:1  ${label}`;
  if (pass) console.log(line);
  else {
    console.log(line);
    failures.push({ label, ratio });
  }
}

if (failures.length) {
  console.error(`\n${failures.length} contrast pair(s) below 4.5:1.`);
  process.exitCode = 1;
} else {
  console.log(`\nAll ${PAIRS.length} contrast pairs meet 4.5:1.`);
}

function contrast(a, b) {
  const l1 = luminance(parseHex(a));
  const l2 = luminance(parseHex(b));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function luminance({ r, g, b }) {
  const channel = (value) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function parseHex(value) {
  const hex = value.replace("#", "");
  const full = hex.length === 3 ? [...hex].map((char) => char + char).join("") : hex;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}
