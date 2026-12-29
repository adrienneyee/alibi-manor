import { writeFileSync } from "node:fs";
import { PUZZLES } from "../js/puzzles.js";
import { verifyPuzzle } from "../js/engine.js";
import { generateOne } from "./generate-puzzles.mjs";

function victimOf(puzzle) {
  return puzzle.people.find((person) => person.role === "victim");
}

function referencesVictim(puzzle) {
  const victim = victimOf(puzzle);
  return [...puzzle.people.flatMap((person) => person.clues || []), ...(puzzle.generalClues || [])]
    .some((clue) => clue.other === victim.id);
}

function nameless(puzzle) {
  const next = JSON.parse(JSON.stringify(puzzle));
  const victim = victimOf(next);
  victim.name = "Victim";
  return next;
}

function stripVictimClues(puzzle) {
  const next = nameless(puzzle);
  const victim = victimOf(next);
  for (const person of next.people) {
    person.clues = (person.clues || []).filter((clue) => clue.other !== victim.id);
  }
  next.generalClues = (next.generalClues || []).filter((clue) => clue.other !== victim.id);
  return next;
}

const repaired = [];
let stripped = 0;
let regenerated = 0;
let seed = 9000;

for (const puzzle of PUZZLES) {
  let next = stripVictimClues(puzzle);
  if (referencesVictim(puzzle)) stripped++;
  if (!verifyPuzzle(next).ok || referencesVictim(next)) {
    let replacement = null;
    let attempts = 0;
    while (!replacement && attempts < 400) {
      attempts++;
      seed++;
      try {
        replacement = generateOne(puzzle.difficulty, seed, puzzle.title);
      } catch {
        replacement = null;
      }
      if (replacement && (!verifyPuzzle(nameless(replacement)).ok || referencesVictim(replacement))) {
        replacement = null;
      }
    }
    if (!replacement) {
      console.error("could not repair", puzzle.id);
      process.exit(1);
    }
    next = nameless(replacement);
    next.id = puzzle.id;
    next.title = puzzle.title;
    next.difficulty = puzzle.difficulty;
    regenerated++;
    console.log("regenerated", puzzle.id, "after", attempts, "attempts");
  }
  repaired.push(next);
}

const body =
  "/* Auto-generated verified puzzle bank. Do not edit by hand. */\n" +
  "export const PUZZLES = " +
  JSON.stringify(repaired) +
  ";\n" +
  "export const PUZZLES_BY_LEVEL = {\n" +
  "  medium: PUZZLES.filter((p) => p.difficulty === 'medium'),\n" +
  "  hard: PUZZLES.filter((p) => p.difficulty === 'hard'),\n" +
  "  expert: PUZZLES.filter((p) => p.difficulty === 'expert'),\n" +
  "  diabolical: PUZZLES.filter((p) => p.difficulty === 'diabolical'),\n" +
  "};\n";
writeFileSync(new URL("../js/puzzles.js", import.meta.url), body);
console.log({ stripped, regenerated, total: repaired.length });
