import { PUZZLES } from "../js/puzzles.js";
import { verifyPuzzle } from "../js/engine.js";

const counts = { hard: 0, expert: 0, diabolical: 0 };
let failed = 0;

for (const puzzle of PUZZLES) {
  const result = verifyPuzzle(puzzle);
  counts[puzzle.difficulty] = (counts[puzzle.difficulty] || 0) + 1;
  const peopleOk =
    (puzzle.difficulty === "hard" && puzzle.people.length === 7) ||
    (puzzle.difficulty === "expert" && puzzle.people.length === 8) ||
    (puzzle.difficulty === "diabolical" && puzzle.people.length === 9);
  const empty = (puzzle.generalClues || []).find((clue) => clue.type === "empty_rows_cols");
  const emptyOk =
    (puzzle.difficulty === "hard" && empty && empty.rows === 2 && empty.cols === 2) ||
    (puzzle.difficulty === "expert" && empty && empty.rows === 1 && empty.cols === 1) ||
    (puzzle.difficulty === "diabolical" && !empty);
  if (!result.ok || puzzle.size !== 9 || !peopleOk || !emptyOk) {
    failed++;
    console.error("FAIL", puzzle.id, {
      size: puzzle.size,
      people: puzzle.people.length,
      empty,
      result,
    });
  }
}

console.log("counts", counts, "total", PUZZLES.length, "failed", failed);
if (failed || counts.hard < 36 || counts.expert < 36 || counts.diabolical < 36) {
  process.exit(1);
}
