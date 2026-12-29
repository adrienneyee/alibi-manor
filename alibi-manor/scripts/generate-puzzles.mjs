import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BLOCKING,
  OCCUPIABLE,
  deduce,
  findSolutions,
  isOccupiable,
  mulberry32,
  murdererFromPlacement,
  pick,
  rateDifficulty,
  roomAt,
  shuffle,
  verifyPuzzle,
} from "../js/engine.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "../js/puzzles.js");

const ROOM_POOL = [
  "Kitchen",
  "Library",
  "Garden",
  "Study",
  "Conservatory",
  "Gallery",
  "Cellar",
  "Ballroom",
  "Pantry",
  "Observatory",
  "Chapel",
  "Workshop",
  "Dining Hall",
  "Music Room",
  "Greenhouse",
  "Archive",
  "Courtyard",
  "Boathouse",
  "Attic",
  "Parlor",
  "Laboratory",
  "Map Room",
  "Wine Vault",
  "Servants Hall",
  "Portrait Room",
  "Orangery",
  "Billiard Room",
  "Morning Room",
];

const CAST = [
  "Ivo Marlow",
  "Sera Quinn",
  "Bram Ellison",
  "Nia Voss",
  "Calder Pike",
  "Lumen Hart",
  "Odette Crane",
  "Felix Ward",
  "Mara Ellison",
  "Jonas Pell",
  "Rhea Colm",
  "Silas Trent",
];

const VICTIMS = [
  "Lord Pember",
  "Ada Whitlock",
  "Professor Keene",
  "Mrs. Daley",
  "Captain Rho",
  "Helena Moss",
  "Victor Lang",
  "Eden Shaw",
];

const TITLES = [
  "The Brass Latch",
  "Rain on the East Wing",
  "A Lamp in the Archive",
  "Supper Left Cooling",
  "The Unlocked Observatory",
  "Footsteps in the Orangery",
  "Midnight in the Map Room",
  "The Second Cup",
  "Glass on the Gallery Floor",
  "A Quiet House",
  "The Missing Page",
  "Wind Through the Chapel",
  "After the Recital",
  "The Garden Door",
  "Smoke in the Workshop",
  "An Empty Chair",
  "The Last Ferry",
  "Letters in the Study",
  "Frost on the Conservatory",
  "The Ninth Candle",
  "A Coat on the Banister",
  "The Closed Ballroom",
  "Salt on the Step",
  "Before the Bell",
  "The Open Cabinet",
  "Ashes in the Grate",
  "A Key with No Door",
  "The Long Corridor",
  "Tea for Three",
  "The Unfinished Portrait",
  "Night Train Delayed",
  "The Broken Vane",
  "Silence in the Vault",
  "A Scarf on the Chair",
  "The Morning After",
  "Lanterns in the Courtyard",
];

const LEVELS = {
  // Every case is 9×9. Difficulty comes from household size, empty lines, and clue depth.
  medium: { size: 9, suspects: 5, rooms: [6, 8], count: 36 },
  hard: { size: 9, suspects: 6, rooms: [7, 8], count: 36 },
  expert: { size: 9, suspects: 7, rooms: [8, 9], count: 36 },
  diabolical: { size: 9, suspects: 8, rooms: [8, 10], count: 36 },
};

function idx(n, r, c) {
  return r * n + c;
}

function generateRooms(n, roomCount, rng) {
  const grid = Array.from({ length: n }, () => Array(n).fill(-1));
  const seeds = [];
  const cells = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push([r, c]);
  const shuffled = shuffle(cells, rng);
  for (const [r, c] of shuffled) {
    if (seeds.length >= roomCount) break;
    if (seeds.every(([sr, sc]) => Math.abs(sr - r) + Math.abs(sc - c) >= 2)) {
      seeds.push([r, c]);
    }
  }
  while (seeds.length < roomCount) {
    const [r, c] = pick(shuffled, rng);
    if (!seeds.some(([sr, sc]) => sr === r && sc === c)) seeds.push([r, c]);
  }
  seeds.forEach(([r, c], i) => {
    grid[r][c] = i;
  });

  const maxSize = Math.ceil((n * n) / roomCount) + 3;
  const sizes = Array(roomCount).fill(1);
  let remaining = n * n - roomCount;
  let guard = 0;
  while (remaining > 0 && guard++ < n * n * 20) {
    const room = Math.floor(rng() * roomCount);
    if (sizes[room] >= maxSize) continue;
    const frontier = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] !== room) continue;
        for (const [dr, dc] of [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ]) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
          if (grid[rr][cc] === -1) frontier.push([rr, cc]);
        }
      }
    }
    if (!frontier.length) continue;
    const [r, c] = pick(frontier, rng);
    grid[r][c] = room;
    sizes[room]++;
    remaining--;
  }

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] !== -1) continue;
      const neigh = [];
      for (const [dr, dc] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
        if (grid[rr][cc] !== -1) neigh.push(grid[rr][cc]);
      }
      grid[r][c] = neigh.length ? pick(neigh, rng) : 0;
    }
  }

  // Drop empty rooms if growth failed, then compact ids.
  const used = [...new Set(grid.flat())].sort((a, b) => a - b);
  const map = new Map(used.map((id, i) => [id, i]));
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) grid[r][c] = map.get(grid[r][c]);
  return { grid, roomCount: used.length };
}

function placeFeatures(n, rooms, rng) {
  const objects = Array.from({ length: n }, () => Array(n).fill(null));
  const windows = [];
  const doors = [];
  const occupiableTypes = [...OCCUPIABLE];
  const blockingTypes = [...BLOCKING];

  const targetObjects = n + 4 + Math.floor(rng() * n);
  let placed = 0;
  const spots = shuffle(
    Array.from({ length: n * n }, (_, i) => ({ r: Math.floor(i / n), c: i % n })),
    rng
  );
  for (const { r, c } of spots) {
    if (placed >= targetObjects) break;
    if (rng() < 0.35) continue;
    const type = rng() < 0.55 ? pick(occupiableTypes, rng) : pick(blockingTypes, rng);
    objects[r][c] = type;
    placed++;
  }

  // Guarantee enough occupiable cells.
  let occ = 0;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!objects[r][c] || OCCUPIABLE.has(objects[r][c])) occ++;
  if (occ < n + 2) {
    for (let r = 0; r < n && occ < n + 2; r++) {
      for (let c = 0; c < n && occ < n + 2; c++) {
        if (objects[r][c] && BLOCKING.has(objects[r][c])) {
          objects[r][c] = rng() < 0.5 ? "carpet" : null;
          occ++;
        }
      }
    }
  }

  const addWall = (list, r, c, dir) => {
    if (!list.some((f) => f.r === r && f.c === c && f.dir === dir)) list.push({ r, c, dir });
  };

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (r === 0 && rng() < 0.28) addWall(windows, r, c, "N");
      if (r === n - 1 && rng() < 0.28) addWall(windows, r, c, "S");
      if (c === 0 && rng() < 0.28) addWall(windows, r, c, "W");
      if (c === n - 1 && rng() < 0.28) addWall(windows, r, c, "E");
    }
  }
  if (windows.length < 3) {
    addWall(windows, 0, Math.floor(n / 2), "N");
    addWall(windows, n - 1, 1, "S");
    addWall(windows, 2, 0, "W");
  }

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (c + 1 < n && rooms[r][c] !== rooms[r][c + 1] && rng() < 0.45) {
        addWall(doors, r, c, "E");
        addWall(doors, r, c + 1, "W");
      }
      if (r + 1 < n && rooms[r][c] !== rooms[r + 1][c] && rng() < 0.45) {
        addWall(doors, r, c, "S");
        addWall(doors, r + 1, c, "N");
      }
    }
  }
  if (rng() < 0.7) addWall(doors, n - 1, Math.floor(n / 2), "S");

  return { objects, windows, doors };
}

function occupiableList(puzzle) {
  const cells = [];
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      if (isOccupiable(puzzle, r, c)) cells.push({ r, c });
    }
  }
  return cells;
}

function placePeople(puzzle, rng) {
  const n = puzzle.size;
  const people = puzzle.people;
  const k = people.length;
  const cells = occupiableList(puzzle);
  const byRow = Array.from({ length: n }, () => []);
  for (const cell of cells) byRow[cell.r].push(cell);

  const rows = shuffle([...Array(n).keys()], rng).slice(0, k);
  const placement = {};
  const usedC = new Set();

  function search(i) {
    if (i === k) {
      const murder = murdererFromPlacement(puzzle, placement);
      return Boolean(murder);
    }
    const r = rows[i];
    const opts = shuffle(
      byRow[r].filter((cell) => !usedC.has(cell.c)),
      rng
    );
    for (const cell of opts) {
      placement[people[i].id] = cell;
      usedC.add(cell.c);
      if (search(i + 1)) return true;
      usedC.delete(cell.c);
      delete placement[people[i].id];
    }
    return false;
  }

  if (!search(0)) return null;
  return placement;
}

function trueCluesFor(puzzle, placement, person, rng, others) {
  const pos = placement[person.id];
  const room = roomAt(puzzle, pos.r, pos.c);
  const obj = puzzle.objects[pos.r][pos.c];
  const clues = [];
  const n = puzzle.size;

  clues.push({ type: "in_room", room });
  for (let id = 0; id < puzzle.roomNames.length; id++) {
    if (id !== room) clues.push({ type: "not_in_room", room: id });
  }
  if (obj && OCCUPIABLE.has(obj)) clues.push({ type: "on_object", object: obj });
  if (!obj) {
    for (const t of OCCUPIABLE) clues.push({ type: "not_on_object", object: t });
  }
  const besideWin = puzzle.windows.some((f) => f.r === pos.r && f.c === pos.c);
  clues.push({ type: besideWin ? "beside_window" : "not_beside_window" });
  const besideDoor = puzzle.doors.some((f) => f.r === pos.r && f.c === pos.c);
  clues.push({ type: besideDoor ? "beside_door" : "not_beside_door" });

  for (const t of [...OCCUPIABLE, ...BLOCKING]) {
    let sameRow = false;
    let sameCol = false;
    for (let i = 0; i < n; i++) {
      if (puzzle.objects[pos.r][i] === t) sameRow = true;
      if (puzzle.objects[i][pos.c] === t) sameCol = true;
    }
    clues.push({ type: sameRow ? "same_row_as_object" : "not_same_row_as_object", object: t });
    clues.push({ type: sameCol ? "same_col_as_object" : "not_same_col_as_object", object: t });
    let beside = false;
    for (const [dr, dc] of [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ]) {
      const rr = pos.r + dr;
      const cc = pos.c + dc;
      if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
      if (roomAt(puzzle, rr, cc) === room && puzzle.objects[rr][cc] === t) beside = true;
    }
    if (beside) clues.push({ type: "beside_object", object: t });
  }

  const corner = (pos.r === 0 || pos.r === n - 1) && (pos.c === 0 || pos.c === n - 1);
  clues.push({ type: corner ? "in_corner" : "not_in_corner" });
  const outer = pos.r === 0 || pos.c === 0 || pos.r === n - 1 || pos.c === n - 1;
  clues.push({ type: outer ? "on_outer" : "not_on_outer" });

  let roomCount = 0;
  for (const p of puzzle.people) {
    const q = placement[p.id];
    if (roomAt(puzzle, q.r, q.c) === room) roomCount++;
  }
  clues.push({ type: roomCount === 1 ? "alone" : "not_alone" });

  for (const other of others) {
    if (other.id === person.id || other.role === "victim") continue;
    const q = placement[other.id];
    const sameRoom = roomAt(puzzle, q.r, q.c) === room;
    clues.push({ type: sameRoom ? "same_room_as" : "not_same_room_as", other: other.id });
    const adj =
      Math.abs(q.r - pos.r) + Math.abs(q.c - pos.c) === 1 && sameRoom;
    clues.push({ type: adj ? "beside_person" : "not_beside_person", other: other.id });
    if (q.c === pos.c && pos.r === q.r - 1) clues.push({ type: "directly_north_of", other: other.id });
    if (q.c === pos.c && pos.r === q.r + 1) clues.push({ type: "directly_south_of", other: other.id });
    if (q.r === pos.r && pos.c === q.c + 1) clues.push({ type: "directly_east_of", other: other.id });
    if (q.r === pos.r && pos.c === q.c - 1) clues.push({ type: "directly_west_of", other: other.id });
    if (q.c === pos.c && pos.r < q.r) clues.push({ type: "north_of", other: other.id });
    if (q.c === pos.c && pos.r > q.r) clues.push({ type: "south_of", other: other.id });
    if (q.r === pos.r && pos.c > q.c) clues.push({ type: "east_of", other: other.id });
    if (q.r === pos.r && pos.c < q.c) clues.push({ type: "west_of", other: other.id });
  }

  return shuffle(clues, rng);
}

function generalTrueClues(puzzle, placement, rng) {
  const clues = [];
  const counts = Array(puzzle.roomNames.length).fill(0);
  for (const p of puzzle.people) {
    const pos = placement[p.id];
    counts[roomAt(puzzle, pos.r, pos.c)]++;
  }
  counts.forEach((n, room) => {
    clues.push({ type: "room_count_eq", room, n });
    if (n >= 1) clues.push({ type: "room_count_at_least", room, n: Math.max(1, n - 1) });
    clues.push({ type: "room_count_at_most", room, n: n + 1 });
  });
  for (const p of puzzle.people) {
    const pos = placement[p.id];
    if (p.role !== "victim" && counts[roomAt(puzzle, pos.r, pos.c)] === 1) {
      clues.push({ type: "nobody_with", other: p.id });
    }
  }
  if (puzzle.people.length < puzzle.size) {
    clues.push({
      type: "empty_rows_cols",
      rows: puzzle.size - puzzle.people.length,
      cols: puzzle.size - puzzle.people.length,
    });
  }
  return shuffle(clues, rng);
}

function clonePuzzle(p) {
  return JSON.parse(JSON.stringify(p));
}

function assignClues(puzzle, personal, general) {
  const next = clonePuzzle(puzzle);
  for (const person of next.people) person.clues = [];
  next.generalClues = [];
  for (const item of personal) {
    const person = next.people.find((p) => p.id === item.subject);
    person.clues.push(item.clue);
  }
  next.generalClues = general.map((g) => g.clue);
  return next;
}

function uniqueOnly(puzzle) {
  const sols = findSolutions(puzzle, 2, { maxNodes: 100000 });
  return sols.length === 1 && !sols.aborted;
}

function solvableUnique(puzzle) {
  if (!uniqueOnly(puzzle)) return false;
  const deduction = deduce(puzzle, { allowContradiction: true, maxTrials: 80 });
  if (!deduction.solved || !deduction.placement) return false;
  const sols = findSolutions(puzzle, 1, { maxNodes: 100000 });
  if (!sols[0] || sols.aborted) return false;
  return puzzle.people.every((p) => {
    const a = sols[0][p.id];
    const b = deduction.placement[p.id];
    return a && b && a.r === b.r && a.c === b.c;
  });
}

function clueKey(item) {
  return JSON.stringify(item);
}

function minimizeClues(puzzle, personal, general, rng, level) {
  let currentPersonal = personal.slice();
  let currentGeneral = general.slice();
  const dropped = [];
  const t0 = Date.now();
  const budget = level === "diabolical" ? 4500 : 3000;

  const stillGood = (p, g, needDeduction) => {
    const candidate = assignClues(puzzle, p, g);
    if (!uniqueOnly(candidate)) return null;
    if (needDeduction) {
      const deduction = deduce(candidate, { allowContradiction: true, maxTrials: 60 });
      if (!deduction.solved) return null;
    }
    return candidate;
  };

  const dropPass = (needDeduction) => {
    let droppedAny = false;
    let personalOrder = shuffle(currentPersonal, rng);
    if (level === "medium") {
      personalOrder.sort((a, b) => {
        const score = (clue) => (clue.type === "in_room" || clue.type === "on_object" || clue.type === "beside_object" ? 2 : 0);
        return score(a.clue) - score(b.clue);
      });
    } else if (level !== "hard") {
      personalOrder.sort((a, b) => {
        const score = (clue) => (clue.type === "in_room" ? 0 : clue.type.startsWith("not_") ? 2 : 1);
        return score(a.clue) - score(b.clue);
      });
    }
    for (const item of personalOrder) {
      if (Date.now() - t0 > budget) break;
      const idx = currentPersonal.indexOf(item);
      if (idx < 0) continue;
      const nextP = currentPersonal.slice();
      nextP.splice(idx, 1);
      const candidate = stillGood(nextP, currentGeneral, needDeduction);
      if (!candidate) continue;
      currentPersonal = nextP;
      dropped.push({ kind: "p", item });
      droppedAny = true;
    }
    const generalOrder = shuffle(currentGeneral, rng);
    for (const item of generalOrder) {
      if (Date.now() - t0 > budget) break;
      const idx = currentGeneral.indexOf(item);
      if (idx < 0) continue;
      if (item.clue.type === "empty_rows_cols") continue;
      const nextG = currentGeneral.slice();
      nextG.splice(idx, 1);
      const candidate = stillGood(currentPersonal, nextG, needDeduction);
      if (!candidate) continue;
      currentGeneral = nextG;
      dropped.push({ kind: "g", item });
      droppedAny = true;
    }
    return droppedAny;
  };

  // First strip redundant clues using uniqueness, then restore deduction if needed.
  let guard = 0;
  while (Date.now() - t0 < budget && guard++ < 4) {
    if (!dropPass(false)) break;
  }

  let current = assignClues(puzzle, currentPersonal, currentGeneral);
  if (!solvableUnique(current)) {
    for (const entry of shuffle(dropped, rng)) {
      if (entry.kind === "p") currentPersonal.push(entry.item);
      else currentGeneral.push(entry.item);
      current = assignClues(puzzle, currentPersonal, currentGeneral);
      if (solvableUnique(current)) break;
    }
  }

  // Final deduction-preserving trim.
  guard = 0;
  while (Date.now() - t0 < budget + 1500 && guard++ < 3) {
    if (!dropPass(true)) break;
  }
  current = assignClues(puzzle, currentPersonal, currentGeneral);

  // Every suspect should have at least one clue when a true clue can be restored.
  for (const person of current.people) {
    if (person.role !== "suspect" || person.clues.length) continue;
    const pool = personal.filter((item) => item.subject === person.id);
    if (!pool.length) continue;
    currentPersonal.push(pool[0]);
    current = assignClues(puzzle, currentPersonal, currentGeneral);
  }

  if (process.env.DEBUG_MIN) {
    console.error("minimize", {
      start: personal.length + general.length,
      end: currentPersonal.length + currentGeneral.length,
      ms: Date.now() - t0,
    });
  }

  return current;
}

function makePeople(levelCfg, rng, victimName) {
  const names = shuffle(CAST, rng).slice(0, levelCfg.suspects);
  const people = names.map((name, i) => ({
    id: "s" + i,
    name,
    role: "suspect",
    clues: [],
  }));
  people.push({ id: "victim", name: victimName, role: "victim", clues: [] });
  return people;
}

function buildBase(level, seed) {
  const cfg = LEVELS[level];
  const rng = mulberry32(seed);
  const suspects = cfg.suspects;
  const size = cfg.size;
  const roomTarget = cfg.rooms[0] + Math.floor(rng() * (cfg.rooms[1] - cfg.rooms[0] + 1));
  const { grid, roomCount } = generateRooms(size, roomTarget, rng);
  if (roomCount < cfg.rooms[0] - 1) return null;
  const names = shuffle(ROOM_POOL, rng).slice(0, roomCount);
  const features = placeFeatures(size, grid, rng);
  const victimName = pick(VICTIMS, rng);
  const people = makePeople({ ...cfg, suspects }, rng, victimName);
  const puzzle = {
    id: "",
    title: "",
    difficulty: level,
    size,
    rooms: grid,
    roomNames: names,
    objects: features.objects,
    windows: features.windows,
    doors: features.doors,
    people,
    generalClues: [],
    solution: {},
    murdererId: "",
  };
  const placement = placePeople(puzzle, rng);
  if (!placement) return null;
  puzzle.solution = placement;
  puzzle.murdererId = murdererFromPlacement(puzzle, placement);
  if (!puzzle.murdererId) return null;
  return { puzzle, rng, placement };
}

export function generateOne(level, seed, title) {
  const built = buildBase(level, seed);
  if (!built) return null;
  const { puzzle, rng, placement } = built;

  const personal = [];
  for (const person of puzzle.people) {
    if (person.role === "victim") continue;
    const raw = trueCluesFor(puzzle, placement, person, rng, puzzle.people);
    // Keep a useful subset of true clues as the starting pool.
    const rank = (c) => {
      const strong = [
        "in_room",
        "on_object",
        "beside_window",
        "beside_door",
        "beside_object",
        "same_room_as",
        "directly_north_of",
        "directly_south_of",
        "directly_east_of",
        "directly_west_of",
        "north_of",
        "south_of",
        "east_of",
        "west_of",
        "beside_person",
        "alone",
        "same_row_as_object",
        "same_col_as_object",
      ];
      return strong.includes(c.type) ? 0 : 1;
    };
    const preferred = raw
      .filter((c) => {
        if (level === "medium" && ["north_of", "south_of", "east_of", "west_of", "directly_north_of", "directly_south_of", "directly_east_of", "directly_west_of", "same_room_as", "not_same_room_as", "beside_person"].includes(c.type)) return rng() < 0.25;
        if (c.type === "not_in_room") return rng() < 0.2;
        if (c.type === "not_on_object") return rng() < 0.15;
        if (c.type === "not_beside_person") return rng() < 0.2;
        if (c.type === "not_in_corner" || c.type === "not_on_outer") return rng() < 0.25;
        return true;
      })
      .sort((a, b) => rank(a) - rank(b));
    const take = preferred.slice(0, level === "medium" ? 10 : level === "diabolical" ? 7 : 8);
    for (const clue of take) personal.push({ subject: person.id, clue });
  }
  const general = generalTrueClues(puzzle, placement, rng)
    .filter((clue) => {
      if (clue.type === "empty_rows_cols") return true;
      if (level === "medium") return clue.type === "room_count_eq" && rng() < 0.45;
      if (level === "hard") return (clue.type === "room_count_eq" || clue.type === "nobody_with") && rng() < 0.55;
      if (clue.type === "room_count_at_most") return rng() < 0.3;
      return rng() < 0.7;
    })
    .map((clue) => ({ clue }));

  let full = assignClues(puzzle, personal, general);
  if (!solvableUnique(full)) {
    // Add stronger giveaways until unique and deductible.
    for (const person of puzzle.people) {
      if (person.role === "victim") continue;
      const pos = placement[person.id];
      personal.push({ subject: person.id, clue: { type: "in_room", room: roomAt(puzzle, pos.r, pos.c) } });
    }
    full = assignClues(puzzle, personal, general);
    if (!solvableUnique(full)) return null;
  }

  const minimized = minimizeClues(full, personal, general, rng, level);
  minimized.title = title;
  minimized.difficulty = level;
  const check = verifyPuzzle(minimized);
  if (!check.ok) return null;

  // Difficulty gates: every case is 9×9, so depth comes from people, empty lines, and clues.
  const rating = check.rating;
  const roomClues = minimized.people.reduce(
    (sum, person) => sum + (person.clues || []).filter((clue) => clue.type === "in_room").length,
    0
  );
  if (minimized.size !== 9) return null;
  if (level === "medium") {
    if (minimized.people.length !== 6) return null;
    if (!minimized.generalClues.some((clue) => clue.type === "empty_rows_cols")) return null;
    const furnitureClues = minimized.people.reduce(
      (sum, person) => sum + (person.clues || []).filter((clue) => clue.type === "on_object" || clue.type === "beside_object").length,
      0
    );
    if (roomClues < 3 && furnitureClues < 3) return null;
    if (rating.relational > 4) return null;
    if (rating.clueCount < 10) return null;
  }
  if (level === "hard") {
    if (minimized.people.length !== 7) return null;
    if (!minimized.generalClues.some((clue) => clue.type === "empty_rows_cols")) return null;
    if (rating.relational + rating.counting < 2 && check.contradictions < 1) return null;
    if (roomClues > 3) return null;
    if (rating.clueCount < 8 || rating.clueCount > 24) return null;
  }
  if (level === "expert") {
    if (minimized.people.length !== 8) return null;
    if (!minimized.generalClues.some((clue) => clue.type === "empty_rows_cols")) return null;
    if (rating.relational < 2 && rating.counting < 2 && check.contradictions < 2) return null;
    if (roomClues > 2) return null;
    if (rating.clueCount < 10 || rating.clueCount > 26) return null;
  }
  if (level === "diabolical") {
    if (minimized.people.length !== 9) return null;
    if (rating.relational + rating.counting < 3 && check.contradictions < 3) return null;
    if (roomClues > 1) return null;
    if (rating.clueCount < 10 || rating.clueCount > 28) return null;
  }

  minimized.meta = {
    score: rating.score,
    techniques: check.techniques,
    contradictions: check.contradictions,
    clueCount: rating.clueCount,
  };
  return minimized;
}

function fingerprint(p) {
  return JSON.stringify({
    s: p.size,
    r: p.rooms,
    o: p.objects,
    ppl: p.people.map((x) => x.name),
    sol: p.solution,
  });
}

async function main() {
  const bank = { hard: [], expert: [], diabolical: [] };
  const seen = new Set();
  let titleIdx = 0;

  for (const level of ["hard", "expert", "diabolical"]) {
    const need = LEVELS[level].count;
    let seed = 1000 + level.length * 97;
    let attempts = 0;
    const maxAttempts = need * 120;
    console.log(`Generating ${need} ${level} puzzles...`);
    while (bank[level].length < need && attempts < maxAttempts) {
      attempts++;
      seed += 1;
      const title = TITLES[titleIdx % TITLES.length] + (titleIdx >= TITLES.length ? ` ${Math.floor(titleIdx / TITLES.length) + 1}` : "");
      let puzzle = null;
      try {
        puzzle = generateOne(level, seed, title);
      } catch (err) {
        console.error(`  ${level} seed ${seed} skipped: ${err.message}`);
        continue;
      }
      if (!puzzle) continue;
      const fp = fingerprint(puzzle);
      if (seen.has(fp)) continue;
      seen.add(fp);
      puzzle.id = `${level}-${String(bank[level].length + 1).padStart(2, "0")}`;
      bank[level].push(puzzle);
      titleIdx++;
      if (bank[level].length % 6 === 0) {
        console.log(`  ${level}: ${bank[level].length}/${need} (attempts ${attempts})`);
      }
    }
    console.log(`Finished ${level}: ${bank[level].length} puzzles in ${attempts} attempts`);
    if (bank[level].length < need) {
      throw new Error(`Only generated ${bank[level].length} ${level} puzzles`);
    }
  }

  const all = [...bank.hard, ...bank.expert, ...bank.diabolical];
  const body =
    "/* Auto-generated verified puzzle bank. Do not edit by hand. */\n" +
    "export const PUZZLES = " +
    JSON.stringify(all) +
    ";\n" +
    "export const PUZZLES_BY_LEVEL = {\n" +
    "  hard: PUZZLES.filter((p) => p.difficulty === 'hard'),\n" +
    "  expert: PUZZLES.filter((p) => p.difficulty === 'expert'),\n" +
    "  diabolical: PUZZLES.filter((p) => p.difficulty === 'diabolical'),\n" +
    "};\n";
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, body);
  console.log(`Wrote ${all.length} puzzles to ${OUT}`);
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirect) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
