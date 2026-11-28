import { evaluateExercise } from "../../app/evaluator/engine.js";

const viewport = { width: 800, height: 600 };
const resultsBody = document.getElementById("results");
const summary = document.getElementById("summary");

window.__harnessResults = { done: false, results: [] };

const fixtures = [
  {
    name: "syntax valid",
    check: { type: "syntax" },
    css: ".a { color: red; }",
    expected: true,
  },
  {
    name: "syntax invalid",
    check: { type: "syntax" },
    css: ".a { color: red;",
    expected: false,
  },
  {
    name: "rule positive",
    check: { type: "rule", selector: ".card", property: "color", value: "#0f766e" },
    css: ".card { color: #0f766e; }",
    expected: true,
  },
  {
    name: "rule negative",
    check: { type: "rule", selector: ".card", property: "color", value: "#0f766e" },
    css: ".card { color: blue; }",
    expected: false,
  },
  {
    name: "computed positive",
    check: { type: "computed", selector: ".x", property: "display", equals: "flex" },
    html: "<div class='x'></div>",
    css: ".x { display: flex; }",
    expected: true,
  },
  {
    name: "computed negative",
    check: { type: "computed", selector: ".x", property: "display", equals: "flex" },
    html: "<div class='x'></div>",
    css: ".x { display: block; }",
    expected: false,
  },
  {
    name: "layout row positive",
    check: { type: "layout", selector: ".row > div", metric: "same-row" },
    html: "<div class='row'><div>a</div><div>b</div></div>",
    css: ".row { display: flex; gap: 1rem; }",
    expected: true,
  },
  {
    name: "layout row negative",
    check: { type: "layout", selector: ".row > div", metric: "same-row" },
    html: "<div class='row'><div>a</div><div>b</div></div>",
    css: ".row { display: block; }",
    expected: false,
  },
  {
    name: "responsive positive",
    check: {
      type: "responsive",
      viewports: [
        {
          width: 390,
          height: 800,
          checks: [{ type: "computed", selector: ".grid", property: "display", equals: "block" }],
        },
        {
          width: 800,
          height: 600,
          checks: [{ type: "computed", selector: ".grid", property: "display", equals: "flex" }],
        },
      ],
    },
    html: "<div class='grid'></div>",
    css: ".grid { display: block; } @media (min-width: 600px) { .grid { display: flex; } }",
    expected: true,
  },
  {
    name: "responsive negative",
    check: {
      type: "responsive",
      viewports: [
        {
          width: 390,
          height: 800,
          checks: [{ type: "computed", selector: ".grid", property: "display", equals: "flex" }],
        },
      ],
    },
    html: "<div class='grid'></div>",
    css: ".grid { display: block; } @media (min-width: 600px) { .grid { display: flex; } }",
    expected: false,
  },
  {
    name: "at-rule positive",
    check: { type: "at-rule", name: "media", condition: "48rem" },
    css: "@media (min-width: 48rem) { .a { color: red; } }",
    expected: true,
  },
  {
    name: "at-rule negative",
    check: { type: "at-rule", name: "media", condition: "60rem" },
    css: "@media (min-width: 48rem) { .a { color: red; } }",
    expected: false,
  },
  {
    name: "custom property positive",
    check: { type: "custom-property", name: "--gap", usedBy: ".card" },
    css: ":root { --gap: 1rem; } .card { gap: var(--gap); }",
    expected: true,
  },
  {
    name: "custom property negative",
    check: { type: "custom-property", name: "--gap", usedBy: ".missing" },
    css: ":root { --gap: 1rem; } .card { gap: var(--gap); }",
    expected: false,
  },
  {
    name: "selector usage positive",
    check: { type: "selector-usage", selector: ".card" },
    css: ".card { color: red; }",
    expected: true,
  },
  {
    name: "selector usage negative",
    check: { type: "selector-usage", selector: ".missing" },
    css: ".card { color: red; }",
    expected: false,
  },
  {
    name: "prohibited negative",
    check: { type: "prohibited", property: "float" },
    css: ".card { float: left; }",
    expected: false,
  },
  {
    name: "prohibited positive",
    check: { type: "prohibited", property: "float" },
    css: ".card { color: red; }",
    expected: true,
  },
  {
    name: "important negative",
    check: { type: "important", expected: false },
    css: ".card { color: red !important; }",
    expected: false,
  },
  {
    name: "important positive",
    check: { type: "important", expected: false },
    css: ".card { color: red; }",
    expected: true,
  },
  {
    name: "function usage positive",
    check: { type: "function-usage", name: "clamp" },
    css: ".card { width: clamp(1rem, 2vw, 3rem); }",
    expected: true,
  },
  {
    name: "function usage negative",
    check: { type: "function-usage", name: "calc" },
    css: ".card { width: clamp(1rem, 2vw, 3rem); }",
    expected: false,
  },
  {
    name: "unit usage positive",
    check: { type: "unit-usage", unit: "rem" },
    css: ".card { padding: 1rem; }",
    expected: true,
  },
  {
    name: "unit usage negative",
    check: { type: "unit-usage", unit: "px" },
    css: ".card { padding: 1rem; }",
    expected: false,
  },
  {
    name: "animation positive",
    check: {
      type: "animation",
      selector: ".box",
      property: "animation-name",
      equals: "fade",
      keyframes: "fade",
    },
    html: "<div class='box'></div>",
    css: "@keyframes fade { from { opacity: 0; } to { opacity: 1; } } .box { animation: fade 1s; }",
    expected: true,
  },
  {
    name: "animation negative",
    check: {
      type: "animation",
      selector: ".box",
      property: "animation-name",
      equals: "fade",
      keyframes: "other",
    },
    html: "<div class='box'></div>",
    css: "@keyframes fade { from { opacity: 0; } to { opacity: 1; } } .box { animation: fade 1s; }",
    expected: false,
  },
  {
    name: "focus positive",
    check: { type: "a11y-focus", selector: ".btn" },
    html: "<button class='btn'>Go</button>",
    css: ".btn:focus { outline: 2px solid #000; }",
    expected: true,
  },
  {
    name: "focus negative",
    check: { type: "a11y-focus", selector: ".btn" },
    html: "<button class='btn'>Go</button>",
    css: ".btn { outline: none; }",
    expected: false,
  },
  {
    name: "contrast positive",
    check: { type: "contrast", selector: ".text", min: 4.5 },
    html: "<p class='text'>Text</p>",
    css: ".text { color: #000; background: #fff; }",
    expected: true,
  },
  {
    name: "contrast negative",
    check: { type: "contrast", selector: ".text", min: 4.5 },
    html: "<p class='text'>Text</p>",
    css: ".text { color: #ccc; background: #fff; }",
    expected: false,
  },
  {
    name: "dom positive",
    check: { type: "dom", selector: ".item", count: 2 },
    html: "<div class='item'></div><div class='item'></div>",
    expected: true,
  },
  {
    name: "dom negative",
    check: { type: "dom", selector: ".item", count: 3 },
    html: "<div class='item'></div><div class='item'></div>",
    expected: false,
  },
  {
    name: "resources positive",
    check: { type: "resources" },
    css: ".a { background: url(data:image/png;base64,aa); }",
    expected: true,
  },
  {
    name: "resources negative",
    check: { type: "resources" },
    css: ".a { background: url(https://example.com/x.png); }",
    expected: false,
  },
];

function row(result) {
  const tr = document.createElement("tr");
  const cells = [
    result.name,
    result.type,
    String(result.expected),
    String(result.actual),
    result.pass ? "PASS" : "FAIL",
    result.detail,
  ];
  cells.forEach((value, index) => {
    const td = document.createElement("td");
    td.textContent = value;
    if (index === 4) td.className = result.pass ? "pass" : "fail";
    if (index === 5) td.className = "detail";
    tr.append(td);
  });
  return tr;
}

async function run() {
  for (const fixture of fixtures) {
    let actual = null;
    let detail = "";
    try {
      const exercise = {
        id: `fixture-${fixture.name.replace(/\s+/g, "-")}`,
        evaluation: { viewport },
        requirements: [{ id: "r1", check: fixture.check }],
      };
      const result = await evaluateExercise({
        exercise,
        html: fixture.html ?? "",
        css: fixture.css ?? "",
        lang: "es",
      });
      const requirement = result.requirements[0];
      actual = Boolean(requirement?.passed);
      detail = requirement?.reason ?? "";
      if (!requirement?.passed && requirement?.params) {
        detail += ` ${JSON.stringify(requirement.params)}`;
      }
    } catch (error) {
      actual = false;
      detail = String(error?.message ?? error);
    }

    const entry = {
      name: fixture.name,
      type: fixture.check.type,
      expected: fixture.expected,
      actual,
      pass: actual === fixture.expected,
      detail,
    };
    window.__harnessResults.results.push(entry);
    resultsBody.append(row(entry));
  }

  const passed = window.__harnessResults.results.filter((item) => item.pass).length;
  const total = window.__harnessResults.results.length;
  window.__harnessResults.done = true;
  window.__harnessResults.passed = passed;
  window.__harnessResults.total = total;
  summary.replaceChildren(
    Object.assign(document.createElement("span"), {
      className: `pill ${passed === total ? "ok" : "bad"}`,
      textContent: `${passed}/${total} fixtures`,
    }),
    Object.assign(document.createElement("span"), {
      className: "pill",
      textContent: `${fixtures.filter((f) => f.expected).length} positivos · ${fixtures.filter((f) => !f.expected).length} negativos`,
    })
  );
}

run().catch((error) => {
  window.__harnessResults.done = true;
  summary.textContent = `Harness error: ${error.message}`;
});
