import { writeFileSync } from "node:fs";
import { PUZZLES } from "../js/puzzles.js";
import { verifyPuzzle } from "../js/engine.js";
import { generateOne } from "./generate-puzzles.mjs";

const TITLES = [
  "Tea Before the Inquest", "A Shawl on the Stair", "The Open Morning Door", "Keys in the Dish",
  "Rain on the Conservatory Step", "The Unlit Lamp", "Footsteps in the Pantry", "A Note by the Kettle",
  "The Garden Bench at Dusk", "Letters Left Unsealed", "Smoke from the Kitchen", "The Spare Cup",
  "Chalk on the Study Sill", "A Coat on the Hook", "The Quiet Landing", "Petals on the Carpet",
  "The Second Breakfast Tray", "Wind in the Orangery", "An Empty Place Card", "The Chapel Door Ajar",
  "Salt on the Windowsill", "A Bell Before Supper", "The Map Left Open", "Linen in the Morning Room",
  "The Unfinished Letter", "Boots by the Garden Door", "A Chair Turned Round", "The Last Biscuit",
  "Frost on the Pantry Glass", "The Open Ledger", "Candles in the Parlor", "A Glove on the Bench",
  "The Side Gate", "Ink on the blotting Pad", "The Warm Hearth", "Lanterns by the Door",
];

const existing = PUZZLES.filter((puzzle) => puzzle.difficulty !== "medium");
const medium = [];
const seen = new Set(existing.map((puzzle) => JSON.stringify({ r: puzzle.rooms, o: puzzle.objects, sol: puzzle.solution })));
let seed = 4200;
let attempts = 0;
const need = 36;

while (medium.length < need && attempts < need * 160) {
  attempts++;
  seed++;
  let puzzle = null;
  try {
    puzzle = generateOne("medium", seed, TITLES[medium.length]);
  } catch (err) {
    console.error("skip", seed, err.message);
    continue;
  }
  if (!puzzle) continue;
  const fp = JSON.stringify({ r: puzzle.rooms, o: puzzle.objects, sol: puzzle.solution });
  if (seen.has(fp)) continue;
  const check = verifyPuzzle(puzzle);
  if (!check.ok) continue;
  seen.add(fp);
  puzzle.id = `medium-${String(medium.length + 1).padStart(2, "0")}`;
  puzzle.title = TITLES[medium.length];
  medium.push(puzzle);
  if (medium.length % 6 === 0) console.log(`medium ${medium.length}/${need} attempts ${attempts}`);
}

if (medium.length < need) {
  console.error(`Only generated ${medium.length} medium puzzles`);
  process.exit(1);
}

const all = [...medium, ...existing];
const body =
  "/* Auto-generated verified puzzle bank. Do not edit by hand. */\n" +
  "export const PUZZLES = " +
  JSON.stringify(all) +
  ";\n" +
  "export const PUZZLES_BY_LEVEL = {\n" +
  "  medium: PUZZLES.filter((p) => p.difficulty === 'medium'),\n" +
  "  hard: PUZZLES.filter((p) => p.difficulty === 'hard'),\n" +
  "  expert: PUZZLES.filter((p) => p.difficulty === 'expert'),\n" +
  "  diabolical: PUZZLES.filter((p) => p.difficulty === 'diabolical'),\n" +
  "};\n";
writeFileSync(new URL("../js/puzzles.js", import.meta.url), body);
console.log("wrote", medium.length, "medium puzzles");
