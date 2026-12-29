import { writeFileSync } from "node:fs";
import { PUZZLES } from "../js/puzzles.js";
import { verifyPuzzle } from "../js/engine.js";

const TITLES = [
  "The Brass Latch", "Rain on the East Wing", "A Lamp in the Archive", "Supper Left Cooling",
  "The Unlocked Observatory", "Footsteps in the Orangery", "Midnight in the Map Room", "The Second Cup",
  "Glass on the Gallery Floor", "A Quiet House", "The Missing Page", "Wind Through the Chapel",
  "After the Recital", "The Garden Door", "Smoke in the Workshop", "An Empty Chair",
  "The Last Ferry", "Letters in the Study", "Frost on the Conservatory", "The Ninth Candle",
  "A Coat on the Banister", "The Closed Ballroom", "Salt on the Step", "Before the Bell",
  "The Open Cabinet", "Ashes in the Grate", "A Key with No Door", "The Long Corridor",
  "Tea for Three", "The Unfinished Portrait", "Night Train Delayed", "The Broken Vane",
  "Silence in the Vault", "A Scarf on the Chair", "The Morning After", "Lanterns in the Courtyard",
  "The Spare Key", "Ink on the Ledger", "A Window Left Ajar", "The Late Carriage",
  "Dust on the Piano", "The Hidden Stair", "Cinders in the grate", "A Note Under the Door",
  "The West Terrace", "Honey on the sill", "The Unsent Letter", "Boots by the Cellar",
  "A Clock Stopped at Ten", "The Blue Room", "Petals in the Hall", "The Locked Drawer",
  "Rainwater in the Pantry", "The Last Guest", "A Mirror Turned Round", "The Empty Peg",
  "Fog on the Lawn", "The Second Keyhole", "Candles in the Chapel", "A Glove on the Stair",
  "The Quiet Boathouse", "Chalk on the Map", "The Unmade Bed", "A Bell with No Rope",
  "The North casement", "Salt and Cedar", "The Missing Place Card", "Linen in the Press",
  "The Open Transom", "A Chair Pulled Out", "The Cold Hearth", "Ivy on the Glass",
  "The Unread Telegram", "Footprints in Flour", "The Sideboard Drawer", "A Match Unstruck",
  "The Garden Bench", "Velvet on the Rail", "The Spare Place", "Ash on the Cuff",
  "The Morning Post", "A Ribbon in the Book", "The Closed Shutter", "Water in the Font",
  "The Last Lantern", "Chairs in a Circle", "The Unlatched Gate", "A Cup Still Warm",
  "The Portrait Stair", "Moss on the Step", "The Hidden Alcove", "A Name Crossed Out",
  "The Winter Garden", "Keys on the Hook", "The Unfinished Game", "A Shawl on the Couch",
  "The East Casement", "Crumbs on the Carpet", "The Silent Bell", "A Door on the Chain",
  "The Late Supper", "Paper in the Grate", "The Unclaimed Coat", "Wax on the sill",
  "The Empty Frame", "A Light in the Attic", "The Second Landing", "Frost on the Latch",
];

function clone(p) {
  return JSON.parse(JSON.stringify(p));
}

function trimGeneral(puzzle) {
  let current = clone(puzzle);
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < current.generalClues.length; i++) {
      if (current.generalClues[i].type === "empty_rows_cols") continue;
      const next = clone(current);
      next.generalClues.splice(i, 1);
      if (verifyPuzzle(next).ok) {
        current = next;
        changed = true;
        break;
      }
    }
  }
  return current;
}

const polished = [];
let i = 0;
for (const puzzle of PUZZLES) {
  const trimmed = trimGeneral(puzzle);
  trimmed.title = TITLES[i] || `${puzzle.title}`;
  const check = verifyPuzzle(trimmed);
  if (!check.ok) {
    console.error("trim broke", puzzle.id);
    puzzle.title = TITLES[i] || puzzle.title;
    polished.push(puzzle);
  } else {
    polished.push(trimmed);
  }
  i++;
}

const body =
  "/* Auto-generated verified puzzle bank. Do not edit by hand. */\n" +
  "export const PUZZLES = " +
  JSON.stringify(polished) +
  ";\n" +
  "export const PUZZLES_BY_LEVEL = {\n" +
  "  medium: PUZZLES.filter((p) => p.difficulty === 'medium'),\n" +
  "  hard: PUZZLES.filter((p) => p.difficulty === 'hard'),\n" +
  "  expert: PUZZLES.filter((p) => p.difficulty === 'expert'),\n" +
  "  diabolical: PUZZLES.filter((p) => p.difficulty === 'diabolical'),\n" +
  "};\n";
writeFileSync(new URL("../js/puzzles.js", import.meta.url), body);

const counts = { hard: 0, expert: 0, diabolical: 0 };
for (const p of polished) counts[p.difficulty]++;
console.log("polished", counts, "titles", new Set(polished.map((p) => p.title)).size);
const d = polished.find((p) => p.id === "diabolical-01");
console.log("diabolical-01 general", d.generalClues.length, "personal", d.people.reduce((s, x) => s + x.clues.length, 0));
