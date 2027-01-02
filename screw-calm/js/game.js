import { PIN_COLORS, screwList } from "./levels.js";

function shuffle(list, seed) {
  const arr = list.slice();
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createSession(level) {
  const parts = level.parts.map((item) => ({ ...item, alive: true, falling: false, screwIds: [] }));
  const screws = [];
  let nextId = 1;
  for (const item of parts) {
    for (const pin of item.screws) {
      const id = nextId++;
      item.screwIds.push(id);
      screws.push({
        id,
        partId: item.id,
        local: pin.local.slice(),
        normal: pin.normal.slice(),
        color: pin.color,
        removed: false,
        blocked: false,
      });
    }
  }

  const counts = {};
  for (const pin of screws) counts[pin.color] = (counts[pin.color] || 0) + 1;
  const needed = [];
  for (const color of level.colors) {
    for (let i = 0; i < (counts[color] || 0) / 3; i++) needed.push(color);
  }
  const ordered = shuffle(needed, level.id * 41 + 7);
  const openCount = 2;

  return {
    level,
    parts,
    screws,
    traySize: 5,
    tray: Array(5).fill(null),
    boxes: [
      ordered[0] ? { color: ordered[0], screws: [] } : null,
      ordered[1] ? { color: ordered[1], screws: [] } : null,
      null,
      null,
    ],
    locked: [false, false, true, true],
    queue: ordered.slice(openCount),
    history: [],
    won: false,
    overflow: false,
    drill: false,
  };
}

export function snapshot(session) {
  session.history.push(
    JSON.stringify({
      removed: session.screws.map((item) => item.removed),
      alive: session.parts.map((item) => item.alive),
      tray: session.tray.map((item) => (item ? item.id : null)),
      boxes: session.boxes.map((box) => (box ? { color: box.color, ids: box.screws.map((item) => item.id) } : null)),
      locked: session.locked.slice(),
      queue: session.queue.slice(),
      traySize: session.traySize,
    })
  );
  if (session.history.length > 30) session.history.shift();
}

export function undo(session) {
  const raw = session.history.pop();
  if (!raw) return false;
  const data = JSON.parse(raw);
  session.screws.forEach((item, i) => {
    item.removed = data.removed[i];
  });
  session.parts.forEach((item, i) => {
    item.alive = data.alive[i];
    item.falling = false;
  });
  session.traySize = data.traySize;
  session.tray = Array(session.traySize).fill(null);
  data.tray.forEach((id, i) => {
    session.tray[i] = id ? screwById(session, id) : null;
  });
  session.boxes = data.boxes.map((box) =>
    box ? { color: box.color, screws: box.ids.map((id) => screwById(session, id)) } : null
  );
  session.locked = data.locked;
  session.queue = data.queue;
  session.won = false;
  session.overflow = false;
  return true;
}

export function unlockBox(session, index) {
  if (!session.locked[index] || !session.queue.length) return false;
  session.locked[index] = false;
  session.boxes[index] = { color: session.queue.shift(), screws: [] };
  drainTray(session);
  completeFullBoxes(session);
  return true;
}

export function screwById(session, id) {
  return session.screws.find((item) => item.id === id);
}

export function partById(session, id) {
  return session.parts.find((item) => item.id === id);
}

function firstOpenBox(session, color) {
  return session.boxes.find((box) => box && box.color === color && box.screws.length < 3);
}

function firstTraySlot(session) {
  return session.tray.findIndex((slot) => !slot);
}

export function destinationFor(session, screw) {
  const box = firstOpenBox(session, screw.color);
  if (box) return { type: "box", box };
  const slot = firstTraySlot(session);
  if (slot >= 0) return { type: "tray", slot };
  return { type: "overflow" };
}

export function canUnscrew(session, screwId) {
  const screw = screwById(session, screwId);
  if (!screw || screw.removed || session.won) return { ok: false, reason: "blocked" };
  if (screw.blocked && !session.drill) return { ok: false, reason: "blocked" };
  const dest = destinationFor(session, screw);
  if (dest.type === "overflow") return { ok: false, reason: "overflow" };
  return { ok: true, dest };
}

export function applyUnscrew(session, screwId) {
  const screw = screwById(session, screwId);
  const dest = destinationFor(session, screw);
  screw.removed = true;
  session.drill = false;
  if (dest.type === "box") dest.box.screws.push(screw);
  else if (dest.type === "tray") session.tray[dest.slot] = screw;
  const part = partById(session, screw.partId);
  const left = part.screwIds.some((id) => !screwById(session, id).removed);
  return { dest, partFreed: !left, part };
}

function compactTray(session) {
  const held = session.tray.filter(Boolean);
  session.tray = Array(session.traySize).fill(null);
  held.forEach((pin, i) => {
    session.tray[i] = pin;
  });
}

export function drainTray(session) {
  let moved = false;
  for (let i = 0; i < session.tray.length; i++) {
    const pin = session.tray[i];
    if (!pin) continue;
    const box = firstOpenBox(session, pin.color);
    if (box) {
      session.tray[i] = null;
      box.screws.push(pin);
      moved = true;
    }
  }
  compactTray(session);
  return moved;
}

export function completeFullBoxes(session) {
  const completed = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < session.boxes.length; i++) {
      const box = session.boxes[i];
      if (box && box.screws.length >= 3) {
        completed.push({ index: i, color: box.color });
        session.boxes[i] = !session.locked[i] && session.queue.length ? { color: session.queue.shift(), screws: [] } : null;
        changed = true;
      }
    }
    if (drainTray(session)) changed = true;
  }
  return completed;
}

export function freePart(session, partId) {
  const part = partById(session, partId);
  if (part) {
    part.alive = false;
    part.falling = true;
  }
}

export function checkWin(session) {
  session.won = session.screws.every((item) => item.removed) && session.parts.every((item) => !item.alive);
  return session.won;
}

export function addTraySlot(session) {
  session.traySize += 1;
  session.tray.push(null);
  session.overflow = false;
}

export function shuffleBoxes(session) {
  const pool = [];
  for (const box of session.boxes) {
    if (!box) continue;
    for (let i = box.screws.length; i < 3; i++) pool.push(box.color);
  }
  pool.push(...session.queue);
  const wanted = [];
  const trayColors = session.tray.filter(Boolean).map((item) => item.color);
  const openColors = session.screws.filter((item) => !item.removed && !item.blocked).map((item) => item.color);
  for (const color of trayColors.concat(openColors)) {
    const idx = pool.indexOf(color);
    if (idx >= 0 && wanted.length < session.level.boxes) {
      wanted.push(color);
      pool.splice(idx, 1);
    }
  }
  const openSlots = session.locked.filter((locked) => !locked).length;
  while (wanted.length < openSlots && pool.length) wanted.push(pool.shift());

  session.boxes = session.boxes.map((box, i) => {
    if (session.locked[i]) return null;
    if (box && box.screws.length) return box;
    if (wanted.length) return { color: wanted.shift(), screws: [] };
    return null;
  });
  session.queue = wanted.concat(pool);
  drainTray(session);
  completeFullBoxes(session);
  session.overflow = false;
}

export function magnetPull(session) {
  const colors = session.boxes.filter(Boolean).map((box) => box.color);
  let moved = 0;
  for (const screw of session.screws) {
    if (screw.removed || screw.blocked || !colors.includes(screw.color)) continue;
    if (!firstOpenBox(session, screw.color)) continue;
    if (destinationFor(session, screw).type === "overflow") continue;
    applyUnscrew(session, screw.id);
    moved += 1;
  }
  completeFullBoxes(session);
  return moved;
}

export function hintScrew(session) {
  const open = session.screws.filter((item) => !item.removed && !item.blocked);
  return open.find((item) => firstOpenBox(session, item.color)) || open[0] || null;
}

export function colorMeta(color) {
  return PIN_COLORS[color];
}

export { screwList };
