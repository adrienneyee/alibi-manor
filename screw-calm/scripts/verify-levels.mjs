import { LEVELS, PIN_COLORS, colorCounts } from "../js/levels.js";

const issues = [];

function fail(msg) {
  issues.push(msg);
}

function pinsOf(level) {
  const pins = [];
  for (const panel of level.panels) {
    for (const pin of panel.pins) {
      pins.push({ ...pin, panelId: panel.id, layer: panel.layer });
    }
  }
  return pins;
}

function contains(panel, x, y) {
  const cx = panel.x + panel.w / 2;
  const cy = panel.y + panel.h / 2;
  if (panel.shape === "circle" || panel.shape === "ellipse") {
    const nx = (x - cx) / (panel.w / 2);
    const ny = (y - cy) / (panel.h / 2);
    return nx * nx + ny * ny <= 1.08;
  }
  if (panel.shape === "triangle") {
    const top = panel.y;
    const bot = panel.y + panel.h;
    if (y < top - 0.4 || y > bot + 0.4) return false;
    const t = Math.max(0.08, Math.min(1, (y - top) / panel.h));
    const half = (panel.w / 2) * t;
    return Math.abs(x - cx) <= half + 0.8;
  }
  return x >= panel.x - 0.6 && x <= panel.x + panel.w + 0.6 && y >= panel.y - 0.6 && y <= panel.y + panel.h + 0.6;
}

function blocked(pin, panels, livePanels) {
  return panels.some(
    (panel) => livePanels.has(panel.id) && panel.layer > pin.layer && contains(panel, pin.x, pin.y)
  );
}

function makeQueue(level) {
  const counts = colorCounts(level);
  const queue = [];
  for (const color of level.colors) {
    const n = (counts[color] || 0) / 3;
    for (let i = 0; i < n; i++) queue.push(color);
  }
  return queue;
}

function solve(level) {
  const panels = level.panels;
  const pins = pinsOf(level);
  const n = pins.length;
  const startQueue = makeQueue(level);
  const startBoxes = startQueue.slice(0, level.boxes).map((color) => ({ color, filled: 0 }));
  const startRest = startQueue.slice(level.boxes);

  const keyOf = (mask, boxes, queue, tray) =>
    mask +
    "|" +
    boxes.map((b) => (b ? b.color + b.filled : "-")).join(",") +
    "|" +
    queue.join(",") +
    "|" +
    tray.slice().sort().join(",");

  const seen = new Set();
  const stack = [
    {
      mask: (1 << n) - 1,
      boxes: startBoxes,
      queue: startRest,
      tray: [],
    },
  ];
  let visits = 0;

  while (stack.length) {
    const state = stack.pop();
    visits += 1;
    if (visits > 80000) return { ok: false, reason: "search limit", visits };
    if (state.mask === 0) return { ok: state.tray.length === 0, visits };

    const livePanels = new Set();
    for (let i = 0; i < n; i++) {
      if (state.mask & (1 << i)) livePanels.add(pins[i].panelId);
    }

    const moves = [];
    for (let i = 0; i < n; i++) {
      if (!(state.mask & (1 << i))) continue;
      if (blocked(pins[i], panels, livePanels)) continue;
      const box = state.boxes.find((b) => b && b.color === pins[i].color && b.filled < 3);
      if (box || state.tray.length < level.tray) moves.push(i);
    }
    moves.sort((a, b) => {
      const am = state.boxes.some((box) => box && box.color === pins[a].color && box.filled < 3) ? 0 : 1;
      const bm = state.boxes.some((box) => box && box.color === pins[b].color && box.filled < 3) ? 0 : 1;
      return am - bm;
    });

    for (const i of moves) {
      const boxes = state.boxes.map((b) => (b ? { ...b } : null));
      const queue = state.queue.slice();
      const tray = state.tray.slice();
      const pin = pins[i];
      const box = boxes.find((b) => b && b.color === pin.color && b.filled < 3);
      if (box) box.filled += 1;
      else tray.push(pin.color);

      let changed = true;
      while (changed) {
        changed = false;
        for (let b = 0; b < boxes.length; b++) {
          if (boxes[b] && boxes[b].filled >= 3) {
            boxes[b] = queue.length ? { color: queue.shift(), filled: 0 } : null;
            changed = true;
          }
        }
        for (let t = 0; t < tray.length; t++) {
          const dest = boxes.find((b) => b && b.color === tray[t] && b.filled < 3);
          if (dest) {
            dest.filled += 1;
            tray.splice(t, 1);
            changed = true;
            break;
          }
        }
      }

      const mask = state.mask & ~(1 << i);
      const key = keyOf(mask, boxes, queue, tray);
      if (seen.has(key)) continue;
      seen.add(key);
      stack.push({ mask, boxes, queue, tray });
    }
  }
  return { ok: false, reason: "no solution", visits };
}

if (LEVELS.length < 30) fail(`only ${LEVELS.length} levels`);

const ids = new Set();
for (const level of LEVELS) {
  const before = issues.length;
  if (ids.has(level.id)) fail(`duplicate id ${level.id}`);
  ids.add(level.id);

  const counts = colorCounts(level);
  for (const color of level.colors) {
    if (!PIN_COLORS[color]) fail(`level ${level.id} unknown color ${color}`);
  }
  for (const [color, count] of Object.entries(counts)) {
    if (!PIN_COLORS[color]) fail(`level ${level.id} pin color ${color}`);
    if (count % 3 !== 0) fail(`level ${level.id} color ${color} count ${count} not multiple of 3`);
    if (!level.colors.includes(color)) fail(`level ${level.id} pin color ${color} missing from colors list`);
  }
  for (const color of level.colors) {
    if (!counts[color]) fail(`level ${level.id} listed color ${color} unused`);
  }

  const pins = pinsOf(level);
  if (pins.length < 6) fail(`level ${level.id} too few pins`);
  if (pins.length > 18) fail(`level ${level.id} too many pins for solver`);

  for (const panel of level.panels) {
    if (!panel.pins.length) fail(`level ${level.id} panel ${panel.id} has no pins`);
    for (const pin of panel.pins) {
      if (!contains(panel, pin.x, pin.y)) {
        fail(`level ${level.id} pin ${pin.color} at ${pin.x},${pin.y} outside ${panel.id}`);
      }
    }
  }

  for (let i = 0; i < pins.length; i++) {
    for (let j = i + 1; j < pins.length; j++) {
      const dx = pins[i].x - pins[j].x;
      const dy = pins[i].y - pins[j].y;
      if (dx * dx + dy * dy < 28) {
        fail(
          `level ${level.id} pins too close: ${pins[i].panelId}(${pins[i].x},${pins[i].y}) ${pins[j].panelId}(${pins[j].x},${pins[j].y})`
        );
      }
    }
  }

  if (issues.length === before) {
    const result = solve(level);
    if (!result.ok) fail(`level ${level.id} ${level.name} unsolved (${result.reason}, visits=${result.visits})`);
    else console.log(`ok  ${String(level.id).padStart(2, "0")}  ${level.name}  pins=${pins.length}  visits=${result.visits}`);
  }
}

if (issues.length) {
  for (const issue of issues) console.error("FAIL:", issue);
  process.exit(1);
}
console.log(`\n${LEVELS.length} levels verified`);
