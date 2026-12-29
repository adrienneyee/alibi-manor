/** Shared puzzle rules, uniqueness solver, and human-style deduction. */

export const OCCUPIABLE = new Set(["chair", "couch", "bed", "carpet"]);
export const BLOCKING = new Set(["table", "shelf", "plant", "cupboard"]);
export const OBJECT_TYPES = [...OCCUPIABLE, ...BLOCKING];

export const DIRS = {
  N: [-1, 0],
  S: [1, 0],
  W: [0, -1],
  E: [0, 1],
};

export function key(r, c) {
  return r + "," + c;
}

export function parseKey(k) {
  const [r, c] = k.split(",").map(Number);
  return { r, c };
}

export function inBounds(n, r, c) {
  return r >= 0 && c >= 0 && r < n && c < n;
}

export function mulberry32(seed) {
  let t = seed >>> 0;
  return function rng() {
    t += 0x6d2b79f5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

export function cellObject(puzzle, r, c) {
  return puzzle.objects[r][c] || null;
}

export function isOccupiable(puzzle, r, c) {
  const obj = cellObject(puzzle, r, c);
  return !obj || OCCUPIABLE.has(obj);
}

export function roomAt(puzzle, r, c) {
  return puzzle.rooms[r][c];
}

export function roomName(puzzle, id) {
  return puzzle.roomNames[id];
}

export function hasFeature(puzzle, r, c, kind) {
  const list = kind === "window" ? puzzle.windows : puzzle.doors;
  return list.some((f) => f.r === r && f.c === c);
}

export function isCorner(n, r, c) {
  return (r === 0 || r === n - 1) && (c === 0 || c === n - 1);
}

export function isOuter(n, r, c) {
  return r === 0 || c === 0 || r === n - 1 || c === n - 1;
}

export function peopleOf(puzzle) {
  return puzzle.people;
}

export function personById(puzzle, id) {
  return puzzle.people.find((p) => p.id === id);
}

export function victimOf(puzzle) {
  return puzzle.people.find((p) => p.role === "victim");
}

export function suspectsOf(puzzle) {
  return puzzle.people.filter((p) => p.role === "suspect");
}

function neighbors4(n, r, c) {
  const out = [];
  for (const [dr, dc] of Object.values(DIRS)) {
    const rr = r + dr;
    const cc = c + dc;
    if (inBounds(n, rr, cc)) out.push({ r: rr, c: cc });
  }
  return out;
}

export function sameRoomAdjacent(puzzle, a, b) {
  if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return false;
  return roomAt(puzzle, a.r, a.c) === roomAt(puzzle, b.r, b.c);
}

export function besideObject(puzzle, r, c, type) {
  const room = roomAt(puzzle, r, c);
  for (const n of neighbors4(puzzle.size, r, c)) {
    if (roomAt(puzzle, n.r, n.c) === room && cellObject(puzzle, n.r, n.c) === type) {
      return true;
    }
  }
  return false;
}

export function objectsInRow(puzzle, r, type) {
  for (let c = 0; c < puzzle.size; c++) {
    if (cellObject(puzzle, r, c) === type) return true;
  }
  return false;
}

export function objectsInCol(puzzle, c, type) {
  for (let r = 0; r < puzzle.size; r++) {
    if (cellObject(puzzle, r, c) === type) return true;
  }
  return false;
}

export function allClues(puzzle) {
  const clues = [];
  for (const p of puzzle.people) {
    for (const clue of p.clues || []) clues.push({ ...clue, subject: p.id });
  }
  for (const clue of puzzle.generalClues || []) clues.push({ ...clue, subject: clue.subject || null });
  return clues;
}

export function murdererFromPlacement(puzzle, placement) {
  const victim = victimOf(puzzle);
  const v = placement[victim.id];
  if (!v) return null;
  const room = roomAt(puzzle, v.r, v.c);
  const others = [];
  for (const p of puzzle.people) {
    if (p.id === victim.id) continue;
    const pos = placement[p.id];
    if (pos && roomAt(puzzle, pos.r, pos.c) === room) others.push(p.id);
  }
  return others.length === 1 ? others[0] : null;
}

function posOf(placement, id) {
  return placement[id] || null;
}

export function clueHolds(puzzle, clue, placement) {
  const n = puzzle.size;
  const sub = clue.subject ? posOf(placement, clue.subject) : null;

  switch (clue.type) {
    case "in_room":
      return sub && roomAt(puzzle, sub.r, sub.c) === clue.room;
    case "not_in_room":
      return sub && roomAt(puzzle, sub.r, sub.c) !== clue.room;
    case "on_object":
      return sub && cellObject(puzzle, sub.r, sub.c) === clue.object;
    case "not_on_object":
      return sub && cellObject(puzzle, sub.r, sub.c) !== clue.object;
    case "beside_window":
      return sub && hasFeature(puzzle, sub.r, sub.c, "window");
    case "not_beside_window":
      return sub && !hasFeature(puzzle, sub.r, sub.c, "window");
    case "beside_door":
      return sub && hasFeature(puzzle, sub.r, sub.c, "door");
    case "not_beside_door":
      return sub && !hasFeature(puzzle, sub.r, sub.c, "door");
    case "beside_object":
      return sub && besideObject(puzzle, sub.r, sub.c, clue.object);
    case "same_row_as_object":
      return sub && objectsInRow(puzzle, sub.r, clue.object);
    case "same_col_as_object":
      return sub && objectsInCol(puzzle, sub.c, clue.object);
    case "not_same_row_as_object":
      return sub && !objectsInRow(puzzle, sub.r, clue.object);
    case "not_same_col_as_object":
      return sub && !objectsInCol(puzzle, sub.c, clue.object);
    case "in_corner":
      return sub && isCorner(n, sub.r, sub.c);
    case "not_in_corner":
      return sub && !isCorner(n, sub.r, sub.c);
    case "on_outer":
      return sub && isOuter(n, sub.r, sub.c);
    case "not_on_outer":
      return sub && !isOuter(n, sub.r, sub.c);
    case "directly_north_of": {
      const other = posOf(placement, clue.other);
      return sub && other && sub.c === other.c && sub.r === other.r - 1;
    }
    case "directly_south_of": {
      const other = posOf(placement, clue.other);
      return sub && other && sub.c === other.c && sub.r === other.r + 1;
    }
    case "directly_east_of": {
      const other = posOf(placement, clue.other);
      return sub && other && sub.r === other.r && sub.c === other.c + 1;
    }
    case "directly_west_of": {
      const other = posOf(placement, clue.other);
      return sub && other && sub.r === other.r && sub.c === other.c - 1;
    }
    case "north_of": {
      const other = posOf(placement, clue.other);
      return sub && other && sub.c === other.c && sub.r < other.r;
    }
    case "south_of": {
      const other = posOf(placement, clue.other);
      return sub && other && sub.c === other.c && sub.r > other.r;
    }
    case "east_of": {
      const other = posOf(placement, clue.other);
      return sub && other && sub.r === other.r && sub.c > other.c;
    }
    case "west_of": {
      const other = posOf(placement, clue.other);
      return sub && other && sub.r === other.r && sub.c < other.c;
    }
    case "same_room_as": {
      const other = posOf(placement, clue.other);
      return sub && other && roomAt(puzzle, sub.r, sub.c) === roomAt(puzzle, other.r, other.c);
    }
    case "not_same_room_as": {
      const other = posOf(placement, clue.other);
      return sub && other && roomAt(puzzle, sub.r, sub.c) !== roomAt(puzzle, other.r, other.c);
    }
    case "beside_person": {
      const other = posOf(placement, clue.other);
      return sub && other && sameRoomAdjacent(puzzle, sub, other);
    }
    case "not_beside_person": {
      const other = posOf(placement, clue.other);
      return sub && other && !sameRoomAdjacent(puzzle, sub, other);
    }
    case "alone": {
      if (!sub) return false;
      const room = roomAt(puzzle, sub.r, sub.c);
      let count = 0;
      for (const p of puzzle.people) {
        const pos = placement[p.id];
        if (pos && roomAt(puzzle, pos.r, pos.c) === room) count++;
      }
      return count === 1;
    }
    case "not_alone": {
      if (!sub) return false;
      const room = roomAt(puzzle, sub.r, sub.c);
      let count = 0;
      for (const p of puzzle.people) {
        const pos = placement[p.id];
        if (pos && roomAt(puzzle, pos.r, pos.c) === room) count++;
      }
      return count >= 2;
    }
    case "room_count_eq": {
      let count = 0;
      for (const p of puzzle.people) {
        const pos = placement[p.id];
        if (pos && roomAt(puzzle, pos.r, pos.c) === clue.room) count++;
      }
      return count === clue.n;
    }
    case "room_count_at_least": {
      let count = 0;
      for (const p of puzzle.people) {
        const pos = placement[p.id];
        if (pos && roomAt(puzzle, pos.r, pos.c) === clue.room) count++;
      }
      return count >= clue.n;
    }
    case "room_count_at_most": {
      let count = 0;
      for (const p of puzzle.people) {
        const pos = placement[p.id];
        if (pos && roomAt(puzzle, pos.r, pos.c) === clue.room) count++;
      }
      return count <= clue.n;
    }
    case "nobody_with": {
      const other = posOf(placement, clue.other);
      if (!other) return false;
      const room = roomAt(puzzle, other.r, other.c);
      let count = 0;
      for (const p of puzzle.people) {
        const pos = placement[p.id];
        if (pos && roomAt(puzzle, pos.r, pos.c) === room) count++;
      }
      return count === 1;
    }
    case "empty_rows_cols": {
      const rows = new Set();
      const cols = new Set();
      for (const p of puzzle.people) {
        const pos = placement[p.id];
        if (!pos) return false;
        rows.add(pos.r);
        cols.add(pos.c);
      }
      return n - rows.size === clue.rows && n - cols.size === clue.cols;
    }
    default:
      return false;
  }
}

export function placementLegal(puzzle, placement, { requireComplete = true } = {}) {
  const n = puzzle.size;
  const usedR = new Set();
  const usedC = new Set();
  const usedCell = new Set();
  let placed = 0;
  for (const p of puzzle.people) {
    const pos = placement[p.id];
    if (!pos) {
      if (requireComplete) return false;
      continue;
    }
    placed++;
    if (!inBounds(n, pos.r, pos.c)) return false;
    if (!isOccupiable(puzzle, pos.r, pos.c)) return false;
    if (usedR.has(pos.r) || usedC.has(pos.c) || usedCell.has(key(pos.r, pos.c))) return false;
    usedR.add(pos.r);
    usedC.add(pos.c);
    usedCell.add(key(pos.r, pos.c));
  }
  if (requireComplete && placed !== puzzle.people.length) return false;
  if (requireComplete) {
    for (const clue of allClues(puzzle)) {
      if (!clueHolds(puzzle, clue, placement)) return false;
    }
    if (!murdererFromPlacement(puzzle, placement)) return false;
  }
  return true;
}

function occupiableCells(puzzle) {
  const cells = [];
  for (let r = 0; r < puzzle.size; r++) {
    for (let c = 0; c < puzzle.size; c++) {
      if (isOccupiable(puzzle, r, c)) cells.push({ r, c });
    }
  }
  return cells;
}

function unaryAllows(puzzle, personId, cell, clue) {
  if (clue.subject && clue.subject !== personId) return true;
  const fake = { [personId]: cell };
  switch (clue.type) {
    case "in_room":
    case "not_in_room":
    case "on_object":
    case "not_on_object":
    case "beside_window":
    case "not_beside_window":
    case "beside_door":
    case "not_beside_door":
    case "beside_object":
    case "same_row_as_object":
    case "same_col_as_object":
    case "not_same_row_as_object":
    case "not_same_col_as_object":
    case "in_corner":
    case "not_in_corner":
    case "on_outer":
    case "not_on_outer":
      return clue.subject === personId ? clueHolds(puzzle, clue, fake) : true;
    default:
      return true;
  }
}

export function initialCandidates(puzzle) {
  const cells = occupiableCells(puzzle);
  const clues = allClues(puzzle);
  const cands = {};
  for (const p of puzzle.people) {
    cands[p.id] = cells.filter((cell) => clues.every((clue) => unaryAllows(puzzle, p.id, cell, clue)));
  }
  return cands;
}

function cloneCands(cands) {
  const out = {};
  for (const id of Object.keys(cands)) out[id] = cands[id].map((c) => ({ r: c.r, c: c.c }));
  return out;
}

function cellEq(a, b) {
  return a.r === b.r && a.c === b.c;
}

function removeCell(list, cell) {
  const next = list.filter((c) => !cellEq(c, cell));
  return next.length === list.length ? list : next;
}

function roomsPossible(puzzle, cells) {
  const set = new Set();
  for (const c of cells) set.add(roomAt(puzzle, c.r, c.c));
  return set;
}

/**
 * Exhaustive uniqueness solver. Returns up to `limit` solutions.
 */
function filterCandsForPlacement(puzzle, cands, placedId, cell) {
  const ids = puzzle.people.map((p) => p.id);
  cands[placedId] = [{ r: cell.r, c: cell.c }];
  for (const id of ids) {
    if (id === placedId) continue;
    cands[id] = cands[id].filter((c) => c.r !== cell.r && c.c !== cell.c);
    if (cands[id].length === 0) return false;
  }

  const clues = allClues(puzzle);
  for (const clue of clues) {
    const a = clue.subject;
    const b = clue.other;
    if (clue.type === "directly_north_of" && (a === placedId || b === placedId)) {
      if (a && cands[a]) {
        cands[a] = cands[a].filter((ca) => cands[b].some((cb) => ca.c === cb.c && ca.r === cb.r - 1));
      }
      if (b && cands[b]) {
        cands[b] = cands[b].filter((cb) => cands[a].some((ca) => ca.c === cb.c && ca.r === cb.r - 1));
      }
    } else if (clue.type === "directly_south_of" && (a === placedId || b === placedId)) {
      cands[a] = cands[a].filter((ca) => cands[b].some((cb) => ca.c === cb.c && ca.r === cb.r + 1));
      cands[b] = cands[b].filter((cb) => cands[a].some((ca) => ca.c === cb.c && ca.r === cb.r + 1));
    } else if (clue.type === "directly_east_of" && (a === placedId || b === placedId)) {
      cands[a] = cands[a].filter((ca) => cands[b].some((cb) => ca.r === cb.r && ca.c === cb.c + 1));
      cands[b] = cands[b].filter((cb) => cands[a].some((ca) => ca.r === cb.r && ca.c === cb.c + 1));
    } else if (clue.type === "directly_west_of" && (a === placedId || b === placedId)) {
      cands[a] = cands[a].filter((ca) => cands[b].some((cb) => ca.r === cb.r && ca.c === cb.c - 1));
      cands[b] = cands[b].filter((cb) => cands[a].some((ca) => ca.r === cb.r && ca.c === cb.c - 1));
    } else if (clue.type === "north_of" && (a === placedId || b === placedId)) {
      cands[a] = cands[a].filter((ca) => cands[b].some((cb) => ca.c === cb.c && ca.r < cb.r));
      cands[b] = cands[b].filter((cb) => cands[a].some((ca) => ca.c === cb.c && ca.r < cb.r));
    } else if (clue.type === "south_of" && (a === placedId || b === placedId)) {
      cands[a] = cands[a].filter((ca) => cands[b].some((cb) => ca.c === cb.c && ca.r > cb.r));
      cands[b] = cands[b].filter((cb) => cands[a].some((ca) => ca.c === cb.c && ca.r > cb.r));
    } else if (clue.type === "east_of" && (a === placedId || b === placedId)) {
      cands[a] = cands[a].filter((ca) => cands[b].some((cb) => ca.r === cb.r && ca.c > cb.c));
      cands[b] = cands[b].filter((cb) => cands[a].some((ca) => ca.r === cb.r && ca.c > cb.c));
    } else if (clue.type === "west_of" && (a === placedId || b === placedId)) {
      cands[a] = cands[a].filter((ca) => cands[b].some((cb) => ca.r === cb.r && ca.c < cb.c));
      cands[b] = cands[b].filter((cb) => cands[a].some((ca) => ca.r === cb.r && ca.c < cb.c));
    } else if (clue.type === "same_room_as" && (a === placedId || b === placedId)) {
      cands[a] = cands[a].filter((ca) =>
        cands[b].some((cb) => roomAt(puzzle, ca.r, ca.c) === roomAt(puzzle, cb.r, cb.c))
      );
      cands[b] = cands[b].filter((cb) =>
        cands[a].some((ca) => roomAt(puzzle, ca.r, ca.c) === roomAt(puzzle, cb.r, cb.c))
      );
    } else if (clue.type === "not_same_room_as" && (a === placedId || b === placedId)) {
      if (cands[a].length === 1) {
        const room = roomAt(puzzle, cands[a][0].r, cands[a][0].c);
        cands[b] = cands[b].filter((cb) => roomAt(puzzle, cb.r, cb.c) !== room);
      }
      if (cands[b].length === 1) {
        const room = roomAt(puzzle, cands[b][0].r, cands[b][0].c);
        cands[a] = cands[a].filter((ca) => roomAt(puzzle, ca.r, ca.c) !== room);
      }
    } else if (clue.type === "beside_person" && (a === placedId || b === placedId)) {
      cands[a] = cands[a].filter((ca) => cands[b].some((cb) => sameRoomAdjacent(puzzle, ca, cb)));
      cands[b] = cands[b].filter((cb) => cands[a].some((ca) => sameRoomAdjacent(puzzle, ca, cb)));
    } else if (clue.type === "not_beside_person" && (a === placedId || b === placedId)) {
      if (cands[a].length === 1) {
        const ca = cands[a][0];
        cands[b] = cands[b].filter((cb) => !sameRoomAdjacent(puzzle, ca, cb));
      }
      if (cands[b].length === 1) {
        const cb = cands[b][0];
        cands[a] = cands[a].filter((ca) => !sameRoomAdjacent(puzzle, ca, cb));
      }
    }
    if ((a && cands[a] && cands[a].length === 0) || (b && cands[b] && cands[b].length === 0)) return false;
  }

  const victim = victimOf(puzzle);
  if (cands[victim.id].length === 1) {
    const v = cands[victim.id][0];
    const room = roomAt(puzzle, v.r, v.c);
    let forced = 0;
    let possible = 0;
    for (const id of ids) {
      if (id === victim.id) continue;
      const inRoom = cands[id].filter((c) => roomAt(puzzle, c.r, c.c) === room);
      if (cands[id].length && cands[id].every((c) => roomAt(puzzle, c.r, c.c) === room)) forced++;
      if (inRoom.length) possible++;
    }
    if (forced > 1 || possible < 1) return false;
  }
  return ids.every((id) => cands[id].length > 0);
}

export function findSolutions(puzzle, limit = 2, { maxNodes = 120000 } = {}) {
  const people = puzzle.people.map((p) => p.id);
  const solutions = [];
  let nodes = 0;
  let aborted = false;

  function search(cands, placedCount) {
    if (solutions.length >= limit || aborted) return;
    nodes++;
    if (nodes > maxNodes) {
      aborted = true;
      return;
    }
    if (placedCount === people.length) {
      const placement = {};
      for (const id of people) placement[id] = { ...cands[id][0] };
      if (placementLegal(puzzle, placement, { requireComplete: true })) {
        solutions.push(placement);
      }
      return;
    }

    let best = null;
    for (const id of people) {
      if (cands[id].length <= 1 && placedCount < people.length) {
        // length 1 still counts as unplaced until we mark it; treat 1 as forced
      }
      if (cands[id].length === 0) return;
      if (cands[id]._placed) continue;
      if (!best || cands[id].length < cands[best].length) best = id;
    }
    // placed people have length 1; distinguish with a set
  }

  function search2(cands, placed) {
    if (solutions.length >= limit || aborted) return;
    nodes++;
    if (nodes > maxNodes) {
      aborted = true;
      return;
    }
    if (placed.size === people.length) {
      const placement = {};
      for (const id of people) placement[id] = { ...cands[id][0] };
      if (placementLegal(puzzle, placement, { requireComplete: true })) {
        solutions.push(placement);
      }
      return;
    }

    // Auto-place naked singles before branching.
    let forced = null;
    for (const id of people) {
      if (placed.has(id)) continue;
      if (cands[id].length === 0) return;
      if (cands[id].length === 1) {
        forced = id;
        break;
      }
    }
    if (forced) {
      const cell = cands[forced][0];
      const next = cloneCands(cands);
      const nextPlaced = new Set(placed);
      nextPlaced.add(forced);
      if (!filterCandsForPlacement(puzzle, next, forced, cell)) return;
      search2(next, nextPlaced);
      return;
    }

    let best = null;
    for (const id of people) {
      if (placed.has(id)) continue;
      if (cands[id].length === 0) return;
      if (!best || cands[id].length < cands[best].length) best = id;
    }

    const options = cands[best].slice();
    for (const cell of options) {
      const next = cloneCands(cands);
      const nextPlaced = new Set(placed);
      nextPlaced.add(best);
      if (!filterCandsForPlacement(puzzle, next, best, cell)) continue;
      next[best] = [{ r: cell.r, c: cell.c }];
      search2(next, nextPlaced);
      if (solutions.length >= limit || aborted) return;
    }
  }

  const start = initialCandidates(puzzle);
  if (people.some((id) => start[id].length === 0)) {
    solutions.aborted = false;
    return solutions;
  }
  search2(start, new Set());
  solutions.aborted = aborted;
  return solutions;
}

function placedMap(cands) {
  const placed = {};
  for (const id of Object.keys(cands)) {
    if (cands[id].length === 1) placed[id] = cands[id][0];
  }
  return placed;
}

function contradiction(cands) {
  return Object.values(cands).some((list) => list.length === 0);
}

function applyUniqueness(puzzle, cands) {
  let changed = false;
  const ids = puzzle.people.map((p) => p.id);
  for (const id of ids) {
    if (cands[id].length !== 1) continue;
    const cell = cands[id][0];
    for (const other of ids) {
      if (other === id) continue;
      const before = cands[other].length;
      cands[other] = cands[other].filter(
        (c) => c.r !== cell.r && c.c !== cell.c && !(c.r === cell.r && c.c === cell.c)
      );
      if (cands[other].length !== before) changed = true;
    }
  }
  return changed;
}

function applyHiddenSingles(puzzle, cands) {
  let changed = false;
  const ids = puzzle.people.map((p) => p.id);
  const n = puzzle.size;

  for (let r = 0; r < n; r++) {
    for (const id of ids) {
      const inRow = cands[id].filter((c) => c.r === r);
      if (inRow.length === 1) {
        const cell = inRow[0];
        const othersCan = ids.some(
          (oid) => oid !== id && cands[oid].some((c) => c.r === r && c.c === cell.c)
        );
        const onlyPerson =
          ids.filter((oid) => cands[oid].some((c) => c.r === r)).length === 1;
        if (!othersCan || onlyPerson) {
          // If this person can only be in this row-cell among remaining? skip weak rule
        }
      }
    }
  }

  // Classic hidden single: a cell that only one person can occupy, and that person
  // is not yet forced elsewhere — only force if the person has that as remaining?
  // Safer hidden single: if a person has all remaining candidates in one row, that
  // row is theirs only when people count equals size. Handle below.

  if (puzzle.people.length === n) {
    for (const id of ids) {
      const rows = new Set(cands[id].map((c) => c.r));
      const cols = new Set(cands[id].map((c) => c.c));
      if (rows.size === 1) {
        const r = [...rows][0];
        for (const other of ids) {
          if (other === id) continue;
          const before = cands[other].length;
          cands[other] = cands[other].filter((c) => c.r !== r);
          if (cands[other].length !== before) changed = true;
        }
      }
      if (cols.size === 1) {
        const col = [...cols][0];
        for (const other of ids) {
          if (other === id) continue;
          const before = cands[other].length;
          cands[other] = cands[other].filter((c) => c.c !== col);
          if (cands[other].length !== before) changed = true;
        }
      }
    }

    for (let r = 0; r < n; r++) {
      const who = ids.filter((id) => cands[id].some((c) => c.r === r));
      if (who.length === 1) {
        const id = who[0];
        const before = cands[id].length;
        cands[id] = cands[id].filter((c) => c.r === r);
        if (cands[id].length !== before) changed = true;
      }
    }
    for (let c = 0; c < n; c++) {
      const who = ids.filter((id) => cands[id].some((cell) => cell.c === c));
      if (who.length === 1) {
        const id = who[0];
        const before = cands[id].length;
        cands[id] = cands[id].filter((cell) => cell.c === c);
        if (cands[id].length !== before) changed = true;
      }
    }
  }

  return changed;
}

function supportExists(list, pred) {
  return list.some(pred);
}

function applyRelational(puzzle, cands) {
  let changed = false;
  const clues = allClues(puzzle);

  function filterSubject(id, pred) {
    const before = cands[id].length;
    cands[id] = cands[id].filter(pred);
    if (cands[id].length !== before) changed = true;
  }

  for (const clue of clues) {
    const a = clue.subject;
    const b = clue.other;
    if (!a || !b || !cands[a] || !cands[b]) {
      if (clue.type === "nobody_with" && clue.other) {
        // handled later
      } else if (!["nobody_with", "room_count_eq", "room_count_at_least", "room_count_at_most", "empty_rows_cols"].includes(clue.type)) {
        continue;
      }
    }

    if (clue.type === "directly_north_of") {
      filterSubject(a, (ca) => supportExists(cands[b], (cb) => ca.c === cb.c && ca.r === cb.r - 1));
      filterSubject(b, (cb) => supportExists(cands[a], (ca) => ca.c === cb.c && ca.r === cb.r - 1));
    } else if (clue.type === "directly_south_of") {
      filterSubject(a, (ca) => supportExists(cands[b], (cb) => ca.c === cb.c && ca.r === cb.r + 1));
      filterSubject(b, (cb) => supportExists(cands[a], (ca) => ca.c === cb.c && ca.r === cb.r + 1));
    } else if (clue.type === "directly_east_of") {
      filterSubject(a, (ca) => supportExists(cands[b], (cb) => ca.r === cb.r && ca.c === cb.c + 1));
      filterSubject(b, (cb) => supportExists(cands[a], (ca) => ca.r === cb.r && ca.c === cb.c + 1));
    } else if (clue.type === "directly_west_of") {
      filterSubject(a, (ca) => supportExists(cands[b], (cb) => ca.r === cb.r && ca.c === cb.c - 1));
      filterSubject(b, (cb) => supportExists(cands[a], (ca) => ca.r === cb.r && ca.c === cb.c - 1));
    } else if (clue.type === "north_of") {
      filterSubject(a, (ca) => supportExists(cands[b], (cb) => ca.c === cb.c && ca.r < cb.r));
      filterSubject(b, (cb) => supportExists(cands[a], (ca) => ca.c === cb.c && ca.r < cb.r));
    } else if (clue.type === "south_of") {
      filterSubject(a, (ca) => supportExists(cands[b], (cb) => ca.c === cb.c && ca.r > cb.r));
      filterSubject(b, (cb) => supportExists(cands[a], (ca) => ca.c === cb.c && ca.r > cb.r));
    } else if (clue.type === "east_of") {
      filterSubject(a, (ca) => supportExists(cands[b], (cb) => ca.r === cb.r && ca.c > cb.c));
      filterSubject(b, (cb) => supportExists(cands[a], (ca) => ca.r === cb.r && ca.c > cb.c));
    } else if (clue.type === "west_of") {
      filterSubject(a, (ca) => supportExists(cands[b], (cb) => ca.r === cb.r && ca.c < cb.c));
      filterSubject(b, (cb) => supportExists(cands[a], (ca) => ca.r === cb.r && ca.c < cb.c));
    } else if (clue.type === "same_room_as") {
      filterSubject(a, (ca) =>
        supportExists(cands[b], (cb) => roomAt(puzzle, ca.r, ca.c) === roomAt(puzzle, cb.r, cb.c))
      );
      filterSubject(b, (cb) =>
        supportExists(cands[a], (ca) => roomAt(puzzle, ca.r, ca.c) === roomAt(puzzle, cb.r, cb.c))
      );
    } else if (clue.type === "not_same_room_as") {
      if (cands[a].length === 1) {
        const room = roomAt(puzzle, cands[a][0].r, cands[a][0].c);
        filterSubject(b, (cb) => roomAt(puzzle, cb.r, cb.c) !== room);
      }
      if (cands[b].length === 1) {
        const room = roomAt(puzzle, cands[b][0].r, cands[b][0].c);
        filterSubject(a, (ca) => roomAt(puzzle, ca.r, ca.c) !== room);
      }
      const roomsA = roomsPossible(puzzle, cands[a]);
      const roomsB = roomsPossible(puzzle, cands[b]);
      if (roomsA.size === 1) {
        const room = [...roomsA][0];
        filterSubject(b, (cb) => roomAt(puzzle, cb.r, cb.c) !== room);
      }
      if (roomsB.size === 1) {
        const room = [...roomsB][0];
        filterSubject(a, (ca) => roomAt(puzzle, ca.r, ca.c) !== room);
      }
    } else if (clue.type === "beside_person") {
      filterSubject(a, (ca) => supportExists(cands[b], (cb) => sameRoomAdjacent(puzzle, ca, cb)));
      filterSubject(b, (cb) => supportExists(cands[a], (ca) => sameRoomAdjacent(puzzle, ca, cb)));
    } else if (clue.type === "not_beside_person") {
      if (cands[a].length === 1) {
        const ca = cands[a][0];
        filterSubject(b, (cb) => !sameRoomAdjacent(puzzle, ca, cb));
      }
      if (cands[b].length === 1) {
        const cb = cands[b][0];
        filterSubject(a, (ca) => !sameRoomAdjacent(puzzle, ca, cb));
      }
    }
  }
  return changed;
}

function applyRoomCounts(puzzle, cands) {
  let changed = false;
  const ids = puzzle.people.map((p) => p.id);
  const clues = allClues(puzzle);

  function mustIn(room) {
    return ids.filter((id) => cands[id].length && cands[id].every((c) => roomAt(puzzle, c.r, c.c) === room));
  }
  function canIn(room) {
    return ids.filter((id) => cands[id].some((c) => roomAt(puzzle, c.r, c.c) === room));
  }
  function forbidRoom(id, room) {
    const before = cands[id].length;
    cands[id] = cands[id].filter((c) => roomAt(puzzle, c.r, c.c) !== room);
    if (cands[id].length !== before) changed = true;
  }
  function forceRoom(id, room) {
    const before = cands[id].length;
    cands[id] = cands[id].filter((c) => roomAt(puzzle, c.r, c.c) === room);
    if (cands[id].length !== before) changed = true;
  }

  for (const clue of clues) {
    if (clue.type === "room_count_eq") {
      const must = mustIn(clue.room);
      const can = canIn(clue.room);
      if (must.length > clue.n || can.length < clue.n) {
        cands[ids[0]] = [];
        return true;
      }
      if (must.length === clue.n) {
        for (const id of can) if (!must.includes(id)) forbidRoom(id, clue.room);
      }
      if (can.length === clue.n) {
        for (const id of can) forceRoom(id, clue.room);
      }
    }
    if (clue.type === "room_count_at_most") {
      const must = mustIn(clue.room);
      if (must.length > clue.n) {
        cands[ids[0]] = [];
        return true;
      }
      if (must.length === clue.n) {
        for (const id of canIn(clue.room)) if (!must.includes(id)) forbidRoom(id, clue.room);
      }
    }
    if (clue.type === "room_count_at_least") {
      const can = canIn(clue.room);
      if (can.length < clue.n) {
        cands[ids[0]] = [];
        return true;
      }
      if (can.length === clue.n) {
        for (const id of can) forceRoom(id, clue.room);
      }
    }
    if (clue.type === "alone" || clue.type === "nobody_with") {
      const target = clue.type === "alone" ? clue.subject : clue.other;
      if (!target) continue;
      const rooms = roomsPossible(puzzle, cands[target]);
      if (rooms.size === 1) {
        const room = [...rooms][0];
        for (const id of ids) if (id !== target) forbidRoom(id, room);
      }
      if (cands[target].length === 1) {
        const room = roomAt(puzzle, cands[target][0].r, cands[target][0].c);
        for (const id of ids) if (id !== target) forbidRoom(id, room);
      }
      // Target cannot occupy a room another person already must occupy.
      for (const room of rooms) {
        const must = mustIn(room).filter((id) => id !== target);
        if (must.length) {
          const before = cands[target].length;
          cands[target] = cands[target].filter((c) => roomAt(puzzle, c.r, c.c) !== room);
          if (cands[target].length !== before) changed = true;
        }
      }
    }
    if (clue.type === "not_alone") {
      const target = clue.subject;
      if (cands[target].length === 1) {
        const room = roomAt(puzzle, cands[target][0].r, cands[target][0].c);
        const others = ids.filter((id) => id !== target && cands[id].some((c) => roomAt(puzzle, c.r, c.c) === room));
        if (others.length === 0) {
          cands[target] = [];
          return true;
        }
      }
    }
  }
  return changed;
}

function applyVictimRule(puzzle, cands) {
  let changed = false;
  const victim = victimOf(puzzle);
  const ids = puzzle.people.map((p) => p.id);
  if (cands[victim.id].length === 0) return false;

  const rooms = roomsPossible(puzzle, cands[victim.id]);
  if (cands[victim.id].length === 1 || rooms.size === 1) {
    const room =
      cands[victim.id].length === 1
        ? roomAt(puzzle, cands[victim.id][0].r, cands[victim.id][0].c)
        : [...rooms][0];
    const must = ids.filter(
      (id) => id !== victim.id && cands[id].every((c) => roomAt(puzzle, c.r, c.c) === room)
    );
    const can = ids.filter(
      (id) => id !== victim.id && cands[id].some((c) => roomAt(puzzle, c.r, c.c) === room)
    );
    if (must.length > 1 || can.length < 1) {
      cands[victim.id] = [];
      return true;
    }
    if (must.length === 1) {
      for (const id of can) {
        if (id !== must[0]) {
          const before = cands[id].length;
          cands[id] = cands[id].filter((c) => roomAt(puzzle, c.r, c.c) !== room);
          if (cands[id].length !== before) changed = true;
        }
      }
    }
    if (can.length === 1) {
      const id = can[0];
      const before = cands[id].length;
      cands[id] = cands[id].filter((c) => roomAt(puzzle, c.r, c.c) === room);
      if (cands[id].length !== before) changed = true;
    }
  } else {
    // Victim cannot stand in a room already packed with two other forced occupants.
    const before = cands[victim.id].length;
    cands[victim.id] = cands[victim.id].filter((cell) => {
      const room = roomAt(puzzle, cell.r, cell.c);
      const must = ids.filter(
        (id) => id !== victim.id && cands[id].length && cands[id].every((c) => roomAt(puzzle, c.r, c.c) === room)
      );
      return must.length <= 1;
    });
    if (cands[victim.id].length !== before) changed = true;
  }
  return changed;
}

function propagate(puzzle, cands, stats) {
  for (let i = 0; i < 80; i++) {
    if (contradiction(cands)) return false;
    let changed = false;
    if (applyUniqueness(puzzle, cands)) {
      changed = true;
      stats.techniques.add("row-column exclusion");
    }
    if (applyHiddenSingles(puzzle, cands)) {
      changed = true;
      stats.techniques.add("hidden single");
    }
    if (applyRelational(puzzle, cands)) {
      changed = true;
      stats.techniques.add("relational link");
    }
    if (applyRoomCounts(puzzle, cands)) {
      changed = true;
      stats.techniques.add("room counting");
    }
    if (applyVictimRule(puzzle, cands)) {
      changed = true;
      stats.techniques.add("shared-room rule");
    }
    if (!changed) break;
  }
  return !contradiction(cands);
}

function allPlaced(cands) {
  return Object.values(cands).every((list) => list.length === 1);
}

function placementFromCands(cands) {
  const placement = {};
  for (const id of Object.keys(cands)) placement[id] = { ...cands[id][0] };
  return placement;
}

/**
 * Human-style deduction. Uses constraint propagation, then contradiction
 * trials (still deduction, not guessing) when needed.
 */
export function deduce(puzzle, { allowContradiction = true, maxTrials = 120 } = {}) {
  const stats = { techniques: new Set(), contradictions: 0, steps: 0 };
  const cands = initialCandidates(puzzle);
  stats.techniques.add("direct clue");

  function solve(state, depth) {
    stats.steps++;
    if (stats.steps > 4000) return null;
    if (!propagate(puzzle, state, stats)) return null;
    if (allPlaced(state)) {
      const placement = placementFromCands(state);
      return placementLegal(puzzle, placement) ? placement : null;
    }
    if (!allowContradiction || depth > 10) return null;
    if (stats.contradictions >= maxTrials) return null;

    let target = null;
    for (const p of puzzle.people) {
      const len = state[p.id].length;
      if (len > 1 && (!target || len < state[target].length)) target = p.id;
    }
    if (!target) return null;
    if (state[target].length > 8) return null;

    const survivors = [];
    for (const cell of state[target]) {
      const trial = cloneCands(state);
      trial[target] = [{ ...cell }];
      stats.contradictions++;
      stats.techniques.add("proof by contradiction");
      const result = solve(trial, depth + 1);
      if (result) survivors.push({ cell, result });
      if (survivors.length > 1) break;
    }
    if (survivors.length === 1) {
      stats.techniques.add("elimination by contradiction");
      return survivors[0].result;
    }
    return null;
  }

  const placement = solve(cands, 0);
  return {
    solved: Boolean(placement),
    placement,
    techniques: [...stats.techniques],
    contradictions: stats.contradictions,
    steps: stats.steps,
  };
}

export function rateDifficulty(puzzle, deduction) {
  const n = puzzle.size;
  const clueCount =
    puzzle.people.reduce((s, p) => s + (p.clues ? p.clues.length : 0), 0) +
    (puzzle.generalClues ? puzzle.generalClues.length : 0);
  const relational = allClues(puzzle).filter((c) =>
    [
      "directly_north_of",
      "directly_south_of",
      "directly_east_of",
      "directly_west_of",
      "north_of",
      "south_of",
      "east_of",
      "west_of",
      "same_room_as",
      "not_same_room_as",
      "beside_person",
      "nobody_with",
      "alone",
    ].includes(c.type)
  ).length;
  const counting = allClues(puzzle).filter((c) =>
    ["room_count_eq", "room_count_at_least", "room_count_at_most", "nobody_with", "empty_rows_cols"].includes(
      c.type
    )
  ).length;

  let score = 0;
  score += (n - 6) * 8;
  score += Math.max(0, 18 - clueCount);
  score += relational * 2;
  score += counting * 3;
  score += Math.min(20, deduction.contradictions);
  if (puzzle.people.length < n) score += 6;
  if (deduction.techniques.includes("room counting")) score += 4;
  if (deduction.techniques.includes("shared-room rule")) score += 3;

  let level = "hard";
  if (n >= 9 || score >= 42) level = "diabolical";
  else if (n >= 8 || score >= 28) level = "expert";
  return { score, level, clueCount, relational, counting };
}

export function verifyPuzzle(puzzle) {
  const solutions = findSolutions(puzzle, 2);
  const unique = solutions.length === 1 && !solutions.aborted;
  const deduction = deduce(puzzle, { allowContradiction: true });
  const matches =
    unique &&
    deduction.solved &&
    Boolean(solutions[0] && deduction.placement) &&
    puzzle.people.every((p) => {
      const a = solutions[0][p.id];
      const b = deduction.placement[p.id];
      return a && b && a.r === b.r && a.c === b.c;
    });
  const murderer = unique ? murdererFromPlacement(puzzle, solutions[0]) : null;
  return {
    unique,
    solutionCount: solutions.length,
    deductionSolved: deduction.solved,
    matchesSolution: matches,
    murderer,
    murdererMatches: murderer === puzzle.murdererId,
    techniques: deduction.techniques,
    contradictions: deduction.contradictions,
    rating: deduction.solved ? rateDifficulty(puzzle, deduction) : null,
    ok: unique && matches && murderer === puzzle.murdererId,
  };
}

export function forcedNext(puzzle, placement) {
  const cands = initialCandidates(puzzle);
  const stats = { techniques: new Set(), contradictions: 0, steps: 0 };
  for (const person of puzzle.people) {
    const pos = placement[person.id];
    if (!pos) continue;
    if (!cands[person.id].some((cell) => cell.r === pos.r && cell.c === pos.c)) {
      return { contradiction: true };
    }
    if (!filterCandsForPlacement(puzzle, cands, person.id, pos)) return { contradiction: true };
  }
  if (!propagate(puzzle, cands, stats)) return { contradiction: true };

  for (const person of puzzle.people) {
    if (placement[person.id]) continue;
    if (cands[person.id] && cands[person.id].length === 1) {
      return { personId: person.id, cell: { ...cands[person.id][0] } };
    }
  }

  let best = null;
  for (const person of puzzle.people) {
    if (placement[person.id] || !cands[person.id]) continue;
    if (!best || cands[person.id].length < best.count) {
      best = { personId: person.id, count: cands[person.id].length };
    }
  }
  if (!best) return null;
  const clueIndex = (personById(puzzle, best.personId).clues || []).findIndex((clue) =>
    ["in_room", "on_object", "beside_object", "beside_window", "beside_door", "alone"].includes(clue.type)
  );
  return { personId: best.personId, clueIndex: clueIndex < 0 ? 0 : clueIndex, lookOnly: true };
}

export function formatClue(puzzle, clue, subjectName) {
  const other = clue.other ? personById(puzzle, clue.other) : null;
  const otherName = other
    ? (other.role === "victim" ? `the victim, ${other.name}` : other.name)
    : "someone";
  const room = clue.room != null ? roomName(puzzle, clue.room) : "";
  const obj = clue.object || "";
  const who = subjectName || "They";

  const article = (word) => (/^[aeiou]/i.test(word) ? "an" : "a");

  switch (clue.type) {
    case "in_room":
      return `${who} was in the ${room}.`;
    case "not_in_room":
      return `${who} was not in the ${room}.`;
    case "on_object":
      if (obj === "chair") return `${who} was sitting on a chair.`;
      if (obj === "couch") return `${who} was sitting on a couch.`;
      if (obj === "bed") return `${who} was on a bed.`;
      if (obj === "carpet") return `${who} was standing on a carpet.`;
      return `${who} was on ${article(obj)} ${obj}.`;
    case "not_on_object":
      return `${who} was not on ${article(obj)} ${obj}.`;
    case "beside_window":
      return `${who} was beside a window.`;
    case "not_beside_window":
      return `${who} was not beside a window.`;
    case "beside_door":
      return `${who} was beside a door.`;
    case "not_beside_door":
      return `${who} was not beside a door.`;
    case "beside_object":
      return `${who} was beside ${article(obj)} ${obj}, in the same room.`;
    case "same_row_as_object":
      return `${who} was in the same row as ${article(obj)} ${obj}.`;
    case "same_col_as_object":
      return `${who} was in the same column as ${article(obj)} ${obj}.`;
    case "not_same_row_as_object":
      return `${who} was not in the same row as any ${obj}.`;
    case "not_same_col_as_object":
      return `${who} was not in the same column as any ${obj}.`;
    case "in_corner":
      return `${who} was in a corner of the house.`;
    case "not_in_corner":
      return `${who} was not in a corner of the house.`;
    case "on_outer":
      return `${who} stood on an outer edge of the house.`;
    case "not_on_outer":
      return `${who} was not on an outer edge of the house.`;
    case "directly_north_of":
      return `${who} was directly north of ${otherName}.`;
    case "directly_south_of":
      return `${who} was directly south of ${otherName}.`;
    case "directly_east_of":
      return `${who} was directly east of ${otherName}.`;
    case "directly_west_of":
      return `${who} was directly west of ${otherName}.`;
    case "north_of":
      return `${who} was north of ${otherName}, in the same column.`;
    case "south_of":
      return `${who} was south of ${otherName}, in the same column.`;
    case "east_of":
      return `${who} was east of ${otherName}, in the same row.`;
    case "west_of":
      return `${who} was west of ${otherName}, in the same row.`;
    case "same_room_as":
      return `${who} was in the same room as ${otherName}.`;
    case "not_same_room_as":
      return `${who} was not in the same room as ${otherName}.`;
    case "beside_person":
      return `${who} was beside ${otherName}, in the same room.`;
    case "not_beside_person":
      return `${who} was not beside ${otherName}.`;
    case "alone":
      return `${who} was alone in a room.`;
    case "not_alone":
      return `${who} shared a room with at least one other person.`;
    case "room_count_eq":
      if (clue.n === 0) return `No one was in the ${room}.`;
      return `Exactly ${clue.n} ${clue.n === 1 ? "person was" : "people were"} in the ${room}.`;
    case "room_count_at_least":
      return `At least ${clue.n} ${clue.n === 1 ? "person was" : "people were"} in the ${room}.`;
    case "room_count_at_most":
      if (clue.n === 0) return `No one was in the ${room}.`;
      return `At most ${clue.n} ${clue.n === 1 ? "person was" : "people were"} in the ${room}.`;
    case "nobody_with":
      return `Nobody else was in the same room as ${otherName}.`;
    case "empty_rows_cols":
      return `Exactly ${clue.rows} row${clue.rows === 1 ? "" : "s"} and ${clue.cols} column${
        clue.cols === 1 ? "" : "s"
      } held no one.`;
    default:
      return `${who}: ${clue.type}`;
  }
}
