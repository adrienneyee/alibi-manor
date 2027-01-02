import { PIN_COLORS } from "./levels.js";

export function panelContains(panel, x, y) {
  const cx = panel.x + panel.w / 2;
  const cy = panel.y + panel.h / 2;
  if (panel.shape === "circle" || panel.shape === "ellipse") {
    const nx = (x - cx) / (panel.w / 2);
    const ny = (y - cy) / (panel.h / 2);
    return nx * nx + ny * ny <= 1.05;
  }
  if (panel.shape === "triangle") {
    const top = panel.y;
    const bot = panel.y + panel.h;
    if (y < top - 0.2 || y > bot + 0.2) return false;
    const t = Math.max(0, Math.min(1, (y - top) / panel.h));
    const half = (panel.w / 2) * Math.max(t, 0.08);
    return Math.abs(x - cx) <= half + 0.6;
  }
  return x >= panel.x - 0.3 && x <= panel.x + panel.w + 0.3 && y >= panel.y - 0.3 && y <= panel.y + panel.h + 0.3;
}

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
  const panels = level.panels.map((panel) => ({
    ...panel,
    alive: true,
    falling: false,
  }));
  const pins = [];
  let nextId = 1;
  for (const panel of panels) {
    panel.pinIds = [];
    for (const pin of panel.pins) {
      const id = nextId++;
      panel.pinIds.push(id);
      pins.push({
        id,
        panelId: panel.id,
        x: pin.x,
        y: pin.y,
        color: pin.color,
        layer: panel.layer,
        removed: false,
      });
    }
  }

  const counts = {};
  for (const pin of pins) counts[pin.color] = (counts[pin.color] || 0) + 1;
  const boxesNeeded = [];
  for (const color of level.colors) {
    const n = (counts[color] || 0) / 3;
    for (let i = 0; i < n; i++) boxesNeeded.push(color);
  }

  const session = {
    level,
    panels,
    pins,
    traySize: level.tray,
    tray: Array(level.tray).fill(null),
    boxes: [],
    queue: [],
    moves: 0,
    won: false,
    overflow: false,
  };

  refreshBlocked(session);
  const openColors = session.pins.filter((p) => !p.blocked).map((p) => p.color);
  const preferred = [];
  const rest = boxesNeeded.slice();
  for (const color of openColors) {
    const idx = rest.indexOf(color);
    if (idx >= 0) {
      preferred.push(color);
      rest.splice(idx, 1);
    }
  }
  const ordered = preferred.concat(shuffle(rest, level.id * 97 + 13));
  session.boxes = ordered.slice(0, level.boxes).map((color) => ({ color, pins: [] }));
  session.queue = ordered.slice(level.boxes);
  return session;
}

export function refreshBlocked(session) {
  for (const pin of session.pins) {
    if (pin.removed) {
      pin.blocked = false;
      continue;
    }
    pin.blocked = session.panels.some(
      (panel) => panel.alive && panel.layer > pin.layer && panelContains(panel, pin.x, pin.y)
    );
  }
}

export function remainingPins(session) {
  return session.pins.filter((p) => !p.removed);
}

export function panelById(session, id) {
  return session.panels.find((p) => p.id === id);
}

export function pinById(session, id) {
  return session.pins.find((p) => p.id === id);
}

function firstOpenBox(session, color) {
  return session.boxes.find((box) => box && box.color === color && box.pins.length < 3);
}

function firstTraySlot(session) {
  return session.tray.findIndex((slot) => !slot);
}

export function destinationFor(session, pin) {
  const box = firstOpenBox(session, pin.color);
  if (box) return { type: "box", box };
  const slot = firstTraySlot(session);
  if (slot >= 0) return { type: "tray", slot };
  return { type: "overflow" };
}

export function canUnscrew(session, pinId) {
  const pin = pinById(session, pinId);
  if (!pin || pin.removed || pin.blocked || session.won) return { ok: false, reason: "blocked" };
  const dest = destinationFor(session, pin);
  if (dest.type === "overflow") return { ok: false, reason: "overflow" };
  return { ok: true, dest };
}

export function applyUnscrew(session, pinId) {
  const pin = pinById(session, pinId);
  const dest = destinationFor(session, pin);
  pin.removed = true;
  session.moves += 1;
  if (dest.type === "box") dest.box.pins.push(pin);
  else if (dest.type === "tray") session.tray[dest.slot] = pin;
  const panel = panelById(session, pin.panelId);
  const left = panel.pinIds.some((id) => !pinById(session, id).removed);
  return { dest, panelFreed: !left, panel };
}

export function completeFullBoxes(session) {
  const completed = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < session.boxes.length; i++) {
      const box = session.boxes[i];
      if (box && box.pins.length >= 3) {
        completed.push({ index: i, color: box.color });
        session.boxes[i] = session.queue.length ? { color: session.queue.shift(), pins: [] } : null;
        changed = true;
      }
    }
    if (drainTray(session)) changed = true;
  }
  return completed;
}

export function drainTray(session) {
  let moved = false;
  for (let i = 0; i < session.tray.length; i++) {
    const pin = session.tray[i];
    if (!pin) continue;
    const box = firstOpenBox(session, pin.color);
    if (box) {
      session.tray[i] = null;
      box.pins.push(pin);
      moved = true;
    }
  }
  if (session.tray.some(Boolean) && session.tray.slice(0, session.traySize).every(Boolean) === false) {
    compactTray(session);
  } else {
    compactTray(session);
  }
  return moved;
}

function compactTray(session) {
  const held = session.tray.filter(Boolean);
  session.tray = Array(session.traySize).fill(null);
  held.forEach((pin, i) => {
    session.tray[i] = pin;
  });
}

export function freePanel(session, panelId) {
  const panel = panelById(session, panelId);
  if (panel) {
    panel.alive = false;
    panel.falling = true;
  }
  refreshBlocked(session);
}

export function checkWin(session) {
  const pinsLeft = remainingPins(session).length;
  const panelsLeft = session.panels.some((p) => p.alive);
  session.won = pinsLeft === 0 && !panelsLeft;
  return session.won;
}

export function addTraySlot(session) {
  session.traySize += 1;
  session.tray.push(null);
  session.overflow = false;
}

export function shuffleBoxes(session) {
  const remaining = [];
  for (const box of session.boxes) {
    if (!box) continue;
    const left = 3 - box.pins.length;
    for (let i = 0; i < left; i++) remaining.push(box.color);
    // keep already placed pins by converting leftover capacity only; rebuild empty boxes
  }
  // Simpler gentle shuffle: rebuild empty boxes from tray + open pin colours.
  const trayColors = session.tray.filter(Boolean).map((p) => p.color);
  refreshBlocked(session);
  const openColors = session.pins.filter((p) => !p.removed && !p.blocked).map((p) => p.color);
  const pool = [];
  for (const box of session.boxes) {
    if (box) {
      const leftover = 3 - box.pins.length;
      for (let i = 0; i < leftover; i++) pool.push(box.color);
    }
  }
  pool.push(...session.queue);

  const wanted = [];
  for (const color of trayColors.concat(openColors)) {
    const idx = pool.indexOf(color);
    if (idx >= 0 && wanted.length < session.level.boxes) {
      wanted.push(color);
      pool.splice(idx, 1);
    }
  }
  while (wanted.length < session.level.boxes && pool.length) wanted.push(pool.shift());

  const kept = session.boxes.map((box) => {
    if (box && box.pins.length) return box;
    return null;
  });

  const nextBoxes = [];
  for (let i = 0; i < session.level.boxes; i++) {
    if (kept[i] && kept[i].pins.length) nextBoxes.push(kept[i]);
    else if (wanted.length) nextBoxes.push({ color: wanted.shift(), pins: [] });
    else nextBoxes.push(null);
  }
  session.boxes = nextBoxes;
  session.queue = wanted.concat(pool);
  drainTray(session);
  completeFullBoxes(session);
  session.overflow = false;
}

export function hintPin(session) {
  refreshBlocked(session);
  const open = session.pins.filter((p) => !p.removed && !p.blocked);
  const match = open.find((p) => firstOpenBox(session, p.color));
  return match || open[0] || null;
}

export function colorMeta(color) {
  return PIN_COLORS[color];
}
