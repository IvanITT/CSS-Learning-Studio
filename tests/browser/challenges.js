import { evaluateExercise } from "../../app/evaluator/engine.js";

const resultsBody = document.getElementById("results");
const summary = document.getElementById("summary");
const lang = "es";

window.__challengeVerification = {
  done: false,
  results: [],
  passed: 0,
  total: 0,
};

function row(result) {
  const tr = document.createElement("tr");
  const cells = [
    result.id,
    result.solutionPassed ? "PASS" : "FAIL",
    result.starterFails ? "FAIL" : "PASS",
    result.ok ? "PASS" : "FAIL",
    result.detail,
  ];
  cells.forEach((value, index) => {
    const td = document.createElement("td");
    td.textContent = value;
    if (index === 1) td.className = result.solutionPassed ? "pass" : "fail";
    if (index === 2) td.className = result.starterFails ? "pass" : "fail";
    if (index === 3) td.className = result.ok ? "pass" : "fail";
    if (index === 4) td.className = "detail";
    tr.append(td);
  });
  return tr;
}

function failedSummary(result) {
  return (result.requirements ?? [])
    .filter((requirement) => !requirement.passed)
    .map((requirement) => `${requirement.id}:${requirement.reason ?? "fail"}`)
    .join(", ");
}

async function loadChallenges() {
  const manifest = await (await fetch("/content/manifest.json")).json();
  const files = await Promise.all(
    (manifest.challenges ?? [])
      .filter((entry) => entry.file)
      .map(async (entry) => {
        const response = await fetch(`/${entry.file}`);
        if (!response.ok) throw new Error(`${entry.file}: ${response.status}`);
        return { file: entry.file, data: await response.json() };
      })
  );
  return files.flatMap((entry) => entry.data.challenges ?? []);
}

function fileContent(challenge, type) {
  return (challenge.files ?? []).find((file) => file.type === type)?.content ?? "";
}

async function run() {
  const params = new URLSearchParams(window.location.search);
  const from = Number(params.get("from") ?? 1);
  const to = Number(params.get("to") ?? 26);
  const challenges = (await loadChallenges()).filter((challenge) => {
    const number = Number(String(challenge.id).replace("ch-", ""));
    return number >= from && number <= to;
  });
  let passed = 0;

  for (const challenge of challenges) {
    const solutionCss = challenge.solution?.css ?? "";
    const solutionHtml = challenge.solution?.html ?? fileContent(challenge, "html");
    const starterCss = fileContent(challenge, "css");
    const starterHtml = fileContent(challenge, "html");
    let solution = null;
    let starter = null;
    let detail = "";

    try {
      solution = await evaluateExercise({
        exercise: challenge,
        css: solutionCss,
        html: solutionHtml,
        lang,
      });
      starter = await evaluateExercise({
        exercise: challenge,
        css: starterCss,
        html: starterHtml,
        lang,
      });
    } catch (error) {
      detail = String(error?.message ?? error);
    }

    const solutionPassed = Boolean(solution?.passed);
    const starterFails = Boolean(starter && !starter.passed);
    const ok = solutionPassed && starterFails;
    if (ok) passed += 1;
    if (!ok) {
      const parts = [];
      if (!solutionPassed && solution) {
        parts.push(`solution ${solution.score}% (${failedSummary(solution)})`);
      }
      if (starter && starter.passed) parts.push("starter passed all requirements");
      detail = parts.join("; ") || detail;
    }

    const result = {
      id: challenge.id,
      solutionPassed,
      starterFails,
      ok,
      detail,
    };
    window.__challengeVerification.results.push(result);
    resultsBody.append(row(result));
  }

  const total = challenges.length;
  window.__challengeVerification.done = true;
  window.__challengeVerification.passed = passed;
  window.__challengeVerification.total = total;
  summary.replaceChildren(
    Object.assign(document.createElement("span"), {
      className: `pill ${passed === total ? "ok" : "bad"}`,
      textContent: `${passed}/${total} challenges verified`,
    }),
    Object.assign(document.createElement("span"), {
      className: "pill",
      textContent: "solution passes · starter fails",
    })
  );
}

run().catch((error) => {
  window.__challengeVerification.done = true;
  window.__challengeVerification.error = String(error?.message ?? error);
  summary.textContent = `Verification error: ${error.message}`;
});
