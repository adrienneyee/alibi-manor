import { PUZZLES, STORY_PUZZLES, BONUS_PUZZLES } from "../js/puzzles.js";
import { WORD_SET } from "../js/words.js";

const errors = [];
const types = {};

function fail(msg) {
  errors.push(msg);
}

if (STORY_PUZZLES.length < 40) fail(`Need at least 40 story puzzles, found ${STORY_PUZZLES.length}`);
if (BONUS_PUZZLES.length < 3) fail(`Need bonus puzzles, found ${BONUS_PUZZLES.length}`);

const ids = new Set();
for (const p of PUZZLES) {
  types[p.type] = (types[p.type] || 0) + 1;
  if (ids.has(p.id)) fail(`Duplicate id ${p.id}`);
  ids.add(p.id);
  if (!p.title || !p.prompt) fail(`${p.id} missing title or prompt`);
  if (!Array.isArray(p.hints) || p.hints.length !== 3) fail(`${p.id} needs 3 hints`);
  if (!p.gems) fail(`${p.id} missing gems`);
}

const required = ["riddle", "logic", "match", "slide", "river", "weigh", "pattern", "anagram", "wordle", "letters", "rotate", "spatial", "tangram", "math", "blocks"];
for (const t of required) {
  if (!types[t]) fail(`Missing puzzle type ${t}`);
}

function solveLogic(p) {
  const { rows, cols, solution } = p.logic;
  if (rows.some((r) => !cols.includes(solution[r]))) fail(`${p.id} logic solution uses unknown column`);
  if (new Set(Object.values(solution)).size !== rows.length) fail(`${p.id} logic solution is not unique per column`);
}

function slideSolvable(tiles) {
  const start = tiles.join(",");
  const goal = tiles.map((_, i) => (i === tiles.length - 1 ? 0 : i + 1)).join(",");
  const q = [tiles.slice()];
  const seen = new Set([start]);
  const size = 3;
  while (q.length) {
    const cur = q.shift();
    if (cur.join(",") === goal) return true;
    const z = cur.indexOf(0);
    const r = Math.floor(z / size), c = z % size;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
      const next = cur.slice();
      const ni = nr * size + nc;
      [next[z], next[ni]] = [next[ni], next[z]];
      const key = next.join(",");
      if (!seen.has(key)) {
        seen.add(key);
        q.push(next);
      }
    }
  }
  return false;
}

function blocksSolvable(spec) {
  const keyOf = (pieces) => pieces.map((p) => `${p.id}:${p.x},${p.y}`).join("|");
  const start = spec.pieces.map((p) => ({ ...p }));
  const q = [start];
  const seen = new Set([keyOf(start)]);
  const occupies = (pieces, x, y, ignore) =>
    pieces.some((p) => p.id !== ignore && x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
  while (q.length) {
    const cur = q.shift();
    const cart = cur.find((p) => p.id === "cart");
    if (cart.x === spec.exit.x && cart.y === spec.exit.y) return true;
    for (const piece of cur) {
      for (const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = piece.x + sx, ny = piece.y + sy;
        if (nx < 0 || ny < 0 || nx + piece.w > spec.w || ny + piece.h > spec.h) continue;
        let blocked = false;
        for (let y = ny; y < ny + piece.h && !blocked; y++) {
          for (let x = nx; x < nx + piece.w; x++) {
            if (occupies(cur, x, y, piece.id)) blocked = true;
          }
        }
        if (blocked) continue;
        const next = cur.map((p) => (p.id === piece.id ? { ...p, x: nx, y: ny } : { ...p }));
        const key = keyOf(next);
        if (!seen.has(key)) {
          seen.add(key);
          q.push(next);
        }
      }
    }
    if (seen.size > 200000) return false;
  }
  return false;
}

for (const p of PUZZLES) {
  if (p.type === "logic") solveLogic(p);
  if (p.type === "wordle" && !WORD_SET.has(p.word.toLowerCase())) fail(`${p.id} word ${p.word} missing from list`);
  if ((p.type === "anagram" || p.type === "letters") && p.tiles.slice().sort().join("") !== p.answer.split("").sort().join("")) {
    fail(`${p.id} tiles do not match answer`);
  }
  if (p.type === "slide" && !slideSolvable(p.slide.tiles)) fail(`${p.id} slide is unsolvable`);
  if (p.type === "match") {
    const ids = new Set([...p.match.sticks, ...p.match.slots].map((s) => s.id));
    if (p.match.solution.some((id) => !ids.has(id))) fail(`${p.id} match solution uses unknown stick`);
    if (p.match.solution.length !== p.match.sticks.length) fail(`${p.id} match solution stick count changed`);
  }
  if (p.type === "rotate" && p.rotate.start.length !== p.rotate.goal.length) fail(`${p.id} rotate size mismatch`);
  if (p.type === "blocks" && !blocksSolvable(p.blocks)) fail(`${p.id} blocks puzzle is unsolvable`);
  if (p.type === "spatial" && !p.spatial.options.some((o) => o.ok || o.id === p.answer)) fail(`${p.id} spatial has no correct option`);
  if (p.type === "riddle" || p.type === "pattern") {
    if (!p.choices.includes(p.answer)) fail(`${p.id} answer not in choices`);
  }
  if (p.type === "math" && !p.answer) fail(`${p.id} math missing answer`);
  if (p.type === "tangram" && p.tangram.pieces.some((piece) => piece.x === piece.tx && piece.y === piece.ty)) {
    fail(`${p.id} tangram starts already solved`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Verified ${PUZZLES.length} puzzles (${STORY_PUZZLES.length} story, ${BONUS_PUZZLES.length} bonus).`);
console.log(types);
