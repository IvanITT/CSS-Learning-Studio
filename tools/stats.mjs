/**
 * Content statistics for the local curriculum. Read-only.
 * Usage: node tools/stats.mjs [--json]
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

export async function collectStats(root = ROOT) {
  const manifest = JSON.parse(await fs.readFile(path.join(root, "content/manifest.json"), "utf8"));
  const modules = [];
  const lessons = [];
  const exercises = [];
  const challenges = [];
  const reference = [];

  for (const entry of manifest.modules ?? []) {
    const data = JSON.parse(await fs.readFile(path.join(root, entry.file), "utf8"));
    modules.push(data.module);
    lessons.push(...(data.lessons ?? []));
  }
  for (const entry of manifest.exerciseFiles ?? []) {
    const data = JSON.parse(await fs.readFile(path.join(root, entry.file), "utf8"));
    exercises.push(...(data.exercises ?? []));
  }
  for (const entry of manifest.challenges ?? []) {
    if (!entry.file) continue;
    const data = JSON.parse(await fs.readFile(path.join(root, entry.file), "utf8"));
    challenges.push(...(data.challenges ?? []));
  }
  for (const entry of manifest.reference ?? []) {
    if (!entry.file) continue;
    const data = JSON.parse(await fs.readFile(path.join(root, entry.file), "utf8"));
    reference.push(...(data.entries ?? []));
  }

  const byModule = modules
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((module) => {
      const moduleLessons = lessons.filter((lesson) => lesson.moduleId === module.id);
      const moduleExercises = exercises.filter((exercise) => exercise.moduleId === module.id);
      return {
        id: module.id,
        order: module.order,
        title: module.title,
        lessons: moduleLessons.length,
        exercises: moduleExercises.length,
        requirements: moduleExercises.reduce(
          (total, exercise) => total + (exercise.requirements?.length ?? 0),
          0
        ),
      };
    });

  const families = {};
  const difficulties = {};
  const tracks = {};
  let requirements = 0;
  let hints = 0;
  for (const exercise of exercises) {
    families[exercise.family] = (families[exercise.family] ?? 0) + 1;
    difficulties[exercise.difficulty] = (difficulties[exercise.difficulty] ?? 0) + 1;
    requirements += exercise.requirements?.length ?? 0;
    hints += exercise.hints?.length ?? 0;
  }
  let challengeRequirements = 0;
  let challengeHints = 0;
  for (const challenge of challenges) {
    tracks[challenge.track] = (tracks[challenge.track] ?? 0) + 1;
    challengeRequirements += challenge.requirements?.length ?? 0;
    challengeHints += challenge.hints?.length ?? 0;
  }

  return {
    counts: {
      modules: modules.length,
      lessons: lessons.length,
      exercises: exercises.length,
      challenges: challenges.length,
      requirements,
      challengeRequirements,
      hints,
      challengeHints,
      reference: reference.length,
    },
    byModule,
    families,
    difficulties,
    tracks,
    target: { modules: 28, lessons: 84, exercises: 224, challenges: 26, reference: 180 },
  };
}

async function main() {
  const stats = await collectStats();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(stats, null, 2));
    return;
  }

  console.log("CSS Learning Studio - content statistics");
  console.log(
    `Modules ${stats.counts.modules} | Lessons ${stats.counts.lessons} | Exercises ${stats.counts.exercises} | Challenges ${stats.counts.challenges} | Requirements ${stats.counts.requirements} | Challenge requirements ${stats.counts.challengeRequirements} | Reference ${stats.counts.reference}`
  );
  console.log("");
  console.log("Module               Lessons  Exercises  Requirements");
  console.log("-------------------------------------------------------");
  for (const module of stats.byModule) {
    console.log(
      `${module.id} ${String(module.title?.en ?? "").slice(0, 24).padEnd(24)} ${String(module.lessons).padStart(7)} ${String(module.exercises).padStart(10)} ${String(module.requirements).padStart(13)}`
    );
  }
  console.log("");
  console.log("Families:");
  for (const [family, count] of Object.entries(stats.families).sort()) {
    console.log(`  ${family.padEnd(22)} ${count}`);
  }
  console.log("");
  console.log("Difficulty:");
  for (const [level, count] of Object.entries(stats.difficulties).sort()) {
    console.log(`  ${level.padEnd(22)} ${count}`);
  }
  console.log("");
  console.log("Challenge tracks:");
  for (const [track, count] of Object.entries(stats.tracks).sort()) {
    console.log(`  ${track.padEnd(22)} ${count}`);
  }
  console.log("");
  console.log(
    `Targets: ${stats.counts.modules}/28 modules, ${stats.counts.lessons}/84 lessons, ${stats.counts.exercises}/224 exercises, ${stats.counts.challenges}/26 challenges, ${stats.counts.reference}/180 reference entries.`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
