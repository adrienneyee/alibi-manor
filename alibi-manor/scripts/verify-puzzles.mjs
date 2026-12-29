import { PUZZLES } from "../js/puzzles.js";
import { verifyPuzzle } from "../js/engine.js";

const counts = { medium: 0, hard: 0, expert: 0, diabolical: 0 };
let failed = 0;

for (const puzzle of PUZZLES) {
  const result = verifyPuzzle(puzzle);
  counts[puzzle.difficulty] = (counts[puzzle.difficulty] || 0) + 1;
  const peopleOk =
    (puzzle.difficulty === "medium" && puzzle.people.length === 6) ||
    (puzzle.difficulty === "hard" && puzzle.people.length === 7) ||
    (puzzle.difficulty === "expert" && puzzle.people.length === 8) ||
    (puzzle.difficulty === "diabolical" && puzzle.people.length === 9);
  const empty = (puzzle.generalClues || []).find((clue) => clue.type === "empty_rows_cols");
  const emptyOk =
    (puzzle.difficulty === "medium" && empty && empty.rows === 3 && empty.cols === 3) ||
    (puzzle.difficulty === "hard" && empty && empty.rows === 2 && empty.cols === 2) ||
    (puzzle.difficulty === "expert" && empty && empty.rows === 1 && empty.cols === 1) ||
    (puzzle.difficulty === "diabolical" && !empty);
  const victim = puzzle.people.find((person) => person.role === "victim");
  const victimClue = [...puzzle.people.flatMap((person) => person.clues || []), ...(puzzle.generalClues || [])]
    .some((clue) => clue.other === victim.id);
  if (!result.ok || puzzle.size !== 9 || !peopleOk || !emptyOk || victimClue || victim.name !== "Victim") {
    failed++;
    console.error("FAIL", puzzle.id, {
      size: puzzle.size,
      people: puzzle.people.length,
      empty,
      result,
      victimClue,
      victimName: victim.name,
    });
  }
}

console.log("counts", counts, "total", PUZZLES.length, "failed", failed);
if (failed || counts.medium < 36 || counts.hard < 36 || counts.expert < 36 || counts.diabolical < 36) {
  process.exit(1);
}
