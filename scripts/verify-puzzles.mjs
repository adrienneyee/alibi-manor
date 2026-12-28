import { PUZZLES } from "../js/puzzles.js";
import { verifyPuzzle } from "../js/engine.js";

const counts = { hard: 0, expert: 0, diabolical: 0 };
let failed = 0;

for (const puzzle of PUZZLES) {
  const result = verifyPuzzle(puzzle);
  counts[puzzle.difficulty] = (counts[puzzle.difficulty] || 0) + 1;
  if (!result.ok) {
    failed++;
    console.error("FAIL", puzzle.id, result);
  }
}

console.log("counts", counts, "total", PUZZLES.length, "failed", failed);
if (failed || counts.hard < 30 || counts.expert < 30 || counts.diabolical < 30) {
  process.exit(1);
}
