import { WORD_SET } from "./words.js";

const norm = (s) => String(s || "").trim().toLowerCase().replace(/[^a-z0-9./]/g, "");

function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function mountPuzzle(board, puzzle, api) {
  const type = puzzle.type;
  if (type === "math") return mountMath(board, puzzle, api);
  if (type === "riddle" || type === "pattern" || type === "spatial") return mountChoices(board, puzzle, api);
  if (type === "anagram" || type === "letters") return mountTiles(board, puzzle, api);
  if (type === "wordle") return mountWordle(board, puzzle, api);
  if (type === "logic") return mountLogic(board, puzzle, api);
  if (type === "slide") return mountSlide(board, puzzle, api);
  if (type === "rotate") return mountRotate(board, puzzle, api);
  if (type === "match") return mountMatch(board, puzzle, api);
  if (type === "river") return mountRiver(board, puzzle, api);
  if (type === "weigh") return mountWeigh(board, puzzle, api);
  if (type === "tangram") return mountTangram(board, puzzle, api);
  if (type === "blocks") return mountBlocks(board, puzzle, api);
  board.textContent = "Unknown puzzle type.";
}

function submitRow(onCheck) {
  const row = el(`<div class="actions"><button class="btn" data-clear>Clear</button><button class="btn primary" data-go>Check</button></div>`);
  row.querySelector("[data-go]").onclick = onCheck;
  return row;
}

function mountMath(board, puzzle, api) {
  let value = "";
  const box = el(`<div class="answer-box">?</div>`);
  const pad = el(`<div class="numpad"></div>`);
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].forEach((k) => {
    const b = el(`<button class="key">${k}</button>`);
    b.onclick = () => {
      if (k === "⌫") value = value.slice(0, -1);
      else if (value.length < 8) value += k;
      box.textContent = value || "?";
    };
    pad.appendChild(b);
  });
  const row = submitRow(() => {
    const ok = [puzzle.answer, ...(puzzle.accept || [])].some((a) => norm(a) === norm(value));
    ok ? api.win() : api.wrong();
  });
  row.querySelector("[data-clear]").onclick = () => {
    value = "";
    box.textContent = "?";
  };
  board.append(box, pad, row);
}

function mountChoices(board, puzzle, api) {
  if (puzzle.sequence) {
    const row = el(`<div class="pattern-row" style="grid-template-columns:repeat(${puzzle.sequence.length},1fr);width:100%"></div>`);
    puzzle.sequence.forEach((s) => row.appendChild(el(`<div class="pill">${s}</div>`)));
    board.appendChild(row);
  }
  if (puzzle.spatial) {
    const wrap = el(`<div class="choices"></div>`);
    puzzle.spatial.options.forEach((opt) => {
      const b = el(`<button class="choice">${opt.id}. ${opt.label}</button>`);
      b.onclick = () => (opt.ok || opt.id === puzzle.answer ? api.win() : api.wrong());
      wrap.appendChild(b);
    });
    board.appendChild(wrap);
    return;
  }
  const wrap = el(`<div class="choices"></div>`);
  (puzzle.choices || []).forEach((c) => {
    const b = el(`<button class="choice">${c}</button>`);
    b.onclick = () => (norm(c) === norm(puzzle.answer) ? api.win() : api.wrong());
    wrap.appendChild(b);
  });
  board.appendChild(wrap);
}

function mountTiles(board, puzzle, api) {
  const targetLen = puzzle.answer.length;
  let built = [];
  const pool = shuffle(puzzle.tiles.map((ch, i) => ({ ch, i, used: false })));
  const box = el(`<div class="answer-box"></div>`);
  const tiles = el(`<div class="letters" style="grid-template-columns:repeat(${Math.min(6, pool.length)},1fr)"></div>`);
  const paint = () => {
    box.textContent = built.map((t) => t.ch).join("") || " ";
    tiles.innerHTML = "";
    pool.forEach((t) => {
      const b = el(`<button class="tile" ${t.used ? "disabled" : ""}>${t.ch}</button>`);
      b.onclick = () => {
        if (built.length >= targetLen) return;
        t.used = true;
        built.push(t);
        paint();
      };
      tiles.appendChild(b);
    });
  };
  const row = submitRow(() => {
    const word = built.map((t) => t.ch).join("");
    norm(word) === norm(puzzle.answer) ? api.win() : api.wrong();
  });
  row.querySelector("[data-clear]").onclick = () => {
    built = [];
    pool.forEach((t) => (t.used = false));
    paint();
  };
  paint();
  board.append(box, tiles, row);
}

function mountWordle(board, puzzle, api) {
  const secret = puzzle.word.toUpperCase();
  const guesses = [];
  let current = "";
  const grid = el(`<div class="wordle"></div>`);
  const keys = el(`<div class="keyboard"></div>`);
  const paint = () => {
    grid.innerHTML = "";
    for (let r = 0; r < 6; r++) {
      const row = el(`<div class="wordle-row"></div>`);
      const g = guesses[r];
      const live = r === guesses.length ? current : "";
      for (let c = 0; c < 5; c++) {
        const cell = el(`<div class="wordle-cell"></div>`);
        if (g) {
          cell.textContent = g.word[c];
          cell.classList.add(g.marks[c]);
        } else if (live[c]) cell.textContent = live[c];
        row.appendChild(cell);
      }
      grid.appendChild(row);
    }
  };
  const mark = (word) => {
    const marks = Array(5).fill("miss");
    const left = {};
    for (let i = 0; i < 5; i++) {
      if (word[i] === secret[i]) marks[i] = "good";
      else left[secret[i]] = (left[secret[i]] || 0) + 1;
    }
    for (let i = 0; i < 5; i++) {
      if (marks[i] === "good") continue;
      if (left[word[i]]) {
        marks[i] = "near";
        left[word[i]]--;
      }
    }
    return marks;
  };
  const enter = () => {
    if (current.length !== 5) return api.toast("Need 5 letters");
    if (!WORD_SET.has(current.toLowerCase()) && current !== secret) return api.toast("Not in the word list");
    const marks = mark(current);
    guesses.push({ word: current, marks });
    const won = current === secret;
    current = "";
    paint();
    if (won) api.win();
    else if (guesses.length >= 6) api.wrong("The word was " + secret);
    else api.softWrong();
  };
  "QWERTYUIOPASDFGHJKLZXCVBNM".split("").forEach((ch) => {
    const b = el(`<button class="key">${ch}</button>`);
    b.onclick = () => {
      if (current.length < 5) current += ch;
      paint();
    };
    keys.appendChild(b);
  });
  const enterBtn = el(`<button class="key wide">Enter</button>`);
  enterBtn.onclick = enter;
  const del = el(`<button class="key wide">Delete</button>`);
  del.onclick = () => {
    current = current.slice(0, -1);
    paint();
  };
  keys.append(enterBtn, del);
  paint();
  board.append(grid, keys);
}

function mountLogic(board, puzzle, api) {
  const { rows, cols, solution } = puzzle.logic;
  const pick = Object.fromEntries(rows.map((r) => [r, ""]));
  const grid = el(`<div class="grid-logic" style="grid-template-columns: 88px repeat(${cols.length},1fr)"></div>`);
  const paint = () => {
    grid.innerHTML = `<div></div>` + cols.map((c) => `<div class="muted" style="text-align:center;font-size:.78rem">${c}</div>`).join("");
    rows.forEach((r) => {
      grid.appendChild(el(`<div style="display:flex;align-items:center;font-weight:700">${r}</div>`));
      cols.forEach((c) => {
        const on = pick[r] === c;
        const b = el(`<button class="cell ${on ? "yes" : ""}">${on ? "●" : ""}</button>`);
        b.onclick = () => {
          pick[r] = c;
          paint();
        };
        grid.appendChild(b);
      });
    });
  };
  const row = submitRow(() => {
    const ok = rows.every((r) => pick[r] === solution[r]);
    ok ? api.win() : api.wrong();
  });
  row.querySelector("[data-clear]").onclick = () => {
    rows.forEach((r) => (pick[r] = ""));
    paint();
  };
  paint();
  board.append(grid, row);
}

function mountSlide(board, puzzle, api) {
  const size = puzzle.slide.size;
  let tiles = puzzle.slide.tiles.slice();
  const grid = el(`<div class="slide" style="grid-template-columns:repeat(${size},72px)"></div>`);
  const solved = () => tiles.every((v, i) => (i === tiles.length - 1 ? v === 0 : v === i + 1));
  const paint = () => {
    grid.innerHTML = "";
    tiles.forEach((v, i) => {
      const b = el(`<button class="slide-tile ${v === 0 ? "empty" : ""}">${v || ""}</button>`);
      b.onclick = () => {
        const z = tiles.indexOf(0);
        const r = Math.floor(i / size), c = i % size, zr = Math.floor(z / size), zc = z % size;
        if (Math.abs(r - zr) + Math.abs(c - zc) === 1) {
          [tiles[i], tiles[z]] = [tiles[z], tiles[i]];
          paint();
          if (solved()) api.win();
        }
      };
      grid.appendChild(b);
    });
  };
  paint();
  board.appendChild(grid);
}

function mountRotate(board, puzzle, api) {
  const { size, start, goal } = puzzle.rotate;
  const state = start.slice();
  const arrows = ["↑", "→", "↓", "←"];
  const grid = el(`<div class="rotate-grid" style="grid-template-columns:repeat(${size},72px)"></div>`);
  const paint = () => {
    grid.innerHTML = "";
    state.forEach((v, i) => {
      const b = el(`<button class="rot-tile">${arrows[v]}</button>`);
      b.onclick = () => {
        state[i] = (state[i] + 1) % 4;
        paint();
        if (state.every((n, idx) => n === goal[idx])) api.win();
      };
      grid.appendChild(b);
    });
  };
  paint();
  board.appendChild(grid);
}

function mountMatch(board, puzzle, api) {
  const spec = puzzle.match;
  const all = [...spec.sticks, ...spec.slots];
  const byId = Object.fromEntries(all.map((s) => [s.id, s]));
  const occupied = new Set(spec.sticks.map((s) => s.id));
  let picked = null;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 280 210");
  const wrap = el(`<div class="match-board"></div>`);
  wrap.appendChild(svg);
  const paint = () => {
    svg.innerHTML = "";
    all.forEach((s) => {
      if (!occupied.has(s.id) && !picked) return;
      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", s.x1);
      line.setAttribute("y1", s.y1);
      line.setAttribute("x2", s.x2);
      line.setAttribute("y2", s.y2);
      line.setAttribute("stroke-linecap", "round");
      line.setAttribute("stroke-width", occupied.has(s.id) ? "8" : "8");
      line.setAttribute("stroke", occupied.has(s.id) ? (picked === s.id ? "#c4653a" : "#8a4b22") : "#b08958");
      if (!occupied.has(s.id)) line.setAttribute("stroke-dasharray", "6 5");
      line.style.cursor = "pointer";
      line.addEventListener("click", () => {
        if (occupied.has(s.id)) {
          picked = picked === s.id ? null : s.id;
        } else if (picked) {
          occupied.delete(picked);
          occupied.add(s.id);
          picked = null;
          const now = [...occupied].sort().join(",");
          const goal = spec.solution.slice().sort().join(",");
          if (now === goal) api.win();
        }
        paint();
      });
      svg.appendChild(line);
      const hit = document.createElementNS("http://www.w3.org/2000/svg", "line");
      hit.setAttribute("x1", s.x1);
      hit.setAttribute("y1", s.y1);
      hit.setAttribute("x2", s.x2);
      hit.setAttribute("y2", s.y2);
      hit.setAttribute("stroke", "transparent");
      hit.setAttribute("stroke-width", "22");
      hit.style.cursor = "pointer";
      hit.addEventListener("click", () => line.dispatchEvent(new Event("click")));
      svg.appendChild(hit);
    });
  };
  const row = submitRow(() => {
    const now = [...occupied].sort().join(",");
    const goal = spec.solution.slice().sort().join(",");
    now === goal ? api.win() : api.wrong();
  });
  row.querySelector("[data-clear]").onclick = () => {
    occupied.clear();
    spec.sticks.forEach((s) => occupied.add(s.id));
    picked = null;
    paint();
  };
  paint();
  board.append(wrap, row);
}

function mountRiver(board, puzzle, api) {
  const spec = puzzle.river;
  const side = Object.fromEntries(spec.items.map((i) => [i.id, "L"]));
  let boat = "L";
  let cargo = [];
  const wrap = el(`<div class="river"><div class="river-banks"><div class="bank" data-l></div><div class="boat" data-b></div><div class="bank" data-r></div></div></div>`);
  const status = el(`<p class="muted">${spec.family ? "Tap a traveler, then the boat. The boat holds two children, or one adult, or one child." : "Tap a traveler, then the boat. Wren must ride with one passenger."}</p>`);
  let selected = null;
  const paint = () => {
    const L = wrap.querySelector("[data-l]");
    const R = wrap.querySelector("[data-r]");
    const B = wrap.querySelector("[data-b]");
    L.innerHTML = "<strong>Near</strong>";
    R.innerHTML = "<strong>Far</strong>";
    B.innerHTML = `<strong>${boat === "L" ? "Boat ◂" : "Boat ▸"}</strong>`;
    spec.items.forEach((item) => {
      const b = el(`<button class="person ${selected === item.id ? "picked" : ""}">${item.name}</button>`);
      b.onclick = () => {
        selected = selected === item.id ? null : item.id;
        paint();
      };
      if (cargo.includes(item.id)) B.appendChild(b);
      else if (side[item.id] === "L") L.appendChild(b);
      else R.appendChild(b);
    });
  };
  const canBoard = (id) => {
    if (spec.family) {
      const next = cargo.concat(id);
      const adults = next.filter((x) => spec.adults.includes(x)).length;
      const kids = next.filter((x) => spec.children.includes(x)).length;
      if (adults > 1) return false;
      if (adults === 1 && kids > 0) return false;
      if (kids > 2) return false;
      return true;
    }
    const keeper = spec.items.find((i) => i.keeper);
    if (keeper && id !== keeper.id && !cargo.includes(keeper.id)) return false;
    return cargo.length < 1 + (spec.capacity || 1);
  };
  wrap.querySelector("[data-b]").onclick = () => {
    if (!selected) return;
    if (cargo.includes(selected)) {
      cargo = cargo.filter((x) => x !== selected);
      side[selected] = boat;
    } else if (side[selected] === boat && canBoard(selected)) {
      cargo.push(selected);
    }
    selected = null;
    paint();
  };
  const go = el(`<button class="btn primary">Cross</button>`);
  go.onclick = () => {
    const keeper = spec.items.find((i) => i.keeper);
    if (spec.family) {
      if (!cargo.length) return api.toast("Someone must row");
    } else if (keeper && !cargo.includes(keeper.id)) return api.toast("Wren must ride");
    cargo.forEach((id) => (side[id] = boat === "L" ? "R" : "L"));
    boat = boat === "L" ? "R" : "L";
    cargo = [];
    if (spec.illegal) {
      for (const bank of ["L", "R"]) {
        if (bank === boat) continue;
        const here = spec.items.filter((i) => side[i.id] === bank && !cargo.includes(i.id)).map((i) => i.id);
        for (const [a, b] of spec.illegal) {
          if (here.includes(a) && here.includes(b) && (!keeper || !here.includes(keeper.id))) {
            api.wrong("Someone was left in danger. The scene resets.");
            spec.items.forEach((i) => (side[i.id] = "L"));
            boat = "L";
            paint();
            return;
          }
        }
      }
    }
    paint();
    if (spec.items.every((i) => side[i.id] === "R")) api.win();
  };
  paint();
  board.append(status, wrap, go);
}

function mountWeigh(board, puzzle, api) {
  const spec = puzzle.weigh;
  if (spec.labels) {
    const wrap = el(`<div class="choices"></div>`);
    spec.choices.forEach((c) => {
      const b = el(`<button class="choice">${c}</button>`);
      b.onclick = () => (c === spec.answer ? api.win() : api.wrong());
      wrap.appendChild(b);
    });
    board.appendChild(wrap);
    return;
  }
  const n = spec.count;
  const place = Array(n).fill("table");
  let weighs = 0;
  const info = el(`<p class="muted">Tap a weight to move it: table → left pan → right pan. Then weigh.</p>`);
  const pans = el(`<div class="scale"><div class="scale-pans"><div class="pan" data-l></div><div class="pan" data-r></div></div></div>`);
  const table = el(`<div class="row" style="flex-wrap:wrap"></div>`);
  const result = el(`<p class="muted" data-res>No weighing yet.</p>`);
  const paint = () => {
    pans.querySelector("[data-l]").innerHTML = "";
    pans.querySelector("[data-r]").innerHTML = "";
    table.innerHTML = "";
    for (let i = 0; i < n; i++) {
      const b = el(`<button class="coin">${i + 1}</button>`);
      b.onclick = () => {
        place[i] = place[i] === "table" ? "L" : place[i] === "L" ? "R" : "table";
        paint();
      };
      if (place[i] === "L") pans.querySelector("[data-l]").appendChild(b);
      else if (place[i] === "R") pans.querySelector("[data-r]").appendChild(b);
      else table.appendChild(b);
    }
  };
  const weightOf = (i) => {
    if (i !== spec.oddIndex) return 1;
    return spec.odd === "heavy" ? 1.2 : 0.8;
  };
  const weighBtn = el(`<button class="btn">Weigh</button>`);
  weighBtn.onclick = () => {
    if (weighs >= spec.maxWeighs) return api.toast("No weighings left. Tap the odd weight.");
    const L = place.map((p, i) => (p === "L" ? i : -1)).filter((i) => i >= 0);
    const R = place.map((p, i) => (p === "R" ? i : -1)).filter((i) => i >= 0);
    if (!L.length || L.length !== R.length) return api.toast("Put the same number on each pan");
    const lw = L.reduce((s, i) => s + weightOf(i), 0);
    const rw = R.reduce((s, i) => s + weightOf(i), 0);
    weighs++;
    result.textContent = lw === rw ? `Balanced. Weighs left: ${spec.maxWeighs - weighs}` : lw > rw ? `Left is heavier. Weighs left: ${spec.maxWeighs - weighs}` : `Right is heavier. Weighs left: ${spec.maxWeighs - weighs}`;
  };
  const accuse = el(`<div class="choices"></div>`);
  for (let i = 0; i < n; i++) {
    const b = el(`<button class="choice">Weight ${i + 1} is the odd one</button>`);
    b.onclick = () => (i === spec.oddIndex ? api.win() : api.wrong());
    accuse.appendChild(b);
  }
  paint();
  board.append(info, pans, table, weighBtn, result, accuse);
}

function mountTangram(board, puzzle, api) {
  const spec = puzzle.tangram;
  const pieces = spec.pieces.map((p) => ({ ...p }));
  let selected = null;
  const wrap = el(`<div class="tangram"></div>`);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${spec.board.w} ${spec.board.h}`);
  wrap.appendChild(svg);
  const snapped = (p) => Math.hypot(p.x - p.tx, p.y - p.ty) < 16 && p.rot % 360 === p.trot;
  const paint = () => {
    svg.innerHTML = `<path d="${spec.outline}" fill="#f7edd9" stroke="#8a6232" stroke-width="3"/>`;
    pieces.forEach((p) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("transform", `translate(${p.x + p.w / 2} ${p.y + p.h / 2}) rotate(${p.rot})`);
      const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      r.setAttribute("x", -p.w / 2);
      r.setAttribute("y", -p.h / 2);
      r.setAttribute("width", p.w);
      r.setAttribute("height", p.h);
      r.setAttribute("rx", "6");
      r.setAttribute("fill", p.color);
      r.setAttribute("stroke", selected === p.id ? "#3b2a1e" : "#fff8ea");
      r.setAttribute("stroke-width", "3");
      g.appendChild(r);
      svg.appendChild(g);
    });
  };
  let drag = null;
  svg.addEventListener("pointerdown", (e) => {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
    const hit = [...pieces].reverse().find((p) => loc.x >= p.x && loc.x <= p.x + p.w && loc.y >= p.y && loc.y <= p.y + p.h);
    if (!hit) return;
    if (selected === hit.id && !drag) {
      hit.rot = (hit.rot + 90) % 360;
    }
    selected = hit.id;
    drag = { id: hit.id, dx: loc.x - hit.x, dy: loc.y - hit.y, moved: false };
    svg.setPointerCapture(e.pointerId);
    paint();
  });
  svg.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
    const p = pieces.find((x) => x.id === drag.id);
    p.x = loc.x - drag.dx;
    p.y = loc.y - drag.dy;
    drag.moved = true;
    paint();
  });
  svg.addEventListener("pointerup", () => {
    if (!drag) return;
    const p = pieces.find((x) => x.id === drag.id);
    if (Math.hypot(p.x - p.tx, p.y - p.ty) < 18) {
      p.x = p.tx;
      p.y = p.ty;
    }
    drag = null;
    paint();
    if (pieces.every(snapped)) api.win();
  });
  paint();
  board.append(wrap);
}

function mountBlocks(board, puzzle, api) {
  const spec = puzzle.blocks;
  const pieces = spec.pieces.map((p) => ({ ...p }));
  const cell = 56;
  const wrap = el(`<div class="blocks" style="position:relative;width:${spec.w * cell}px;height:${spec.h * cell}px;background:#f3e6cc;border-radius:16px;border:1.5px solid #c9a57a"></div>`);
  const exit = spec.exit;
  const paint = () => {
    wrap.innerHTML = "";
    const gold = el(`<div style="position:absolute;left:${exit.x * cell}px;top:${exit.y * cell}px;width:${exit.w * cell}px;height:${exit.h * cell}px;background:#f0c56a55;border:2px dashed #b8742c;border-radius:10px"></div>`);
    wrap.appendChild(gold);
    pieces.forEach((p) => {
      const b = el(`<button class="block" style="position:absolute;left:${p.x * cell + 3}px;top:${p.y * cell + 3}px;width:${p.w * cell - 6}px;height:${p.h * cell - 6}px;background:${p.color}">${p.id === "cart" ? "Cart" : ""}</button>`);
      let start = null;
      b.onpointerdown = (e) => {
        start = { x: e.clientX, y: e.clientY };
        b.setPointerCapture(e.pointerId);
      };
      b.onpointerup = (e) => {
        if (!start) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        start = null;
        if (Math.hypot(dx, dy) < 16) return;
        const sx = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0;
        const sy = sx ? 0 : Math.sign(dy);
        tryMove(p, sx, sy);
      };
      wrap.appendChild(b);
    });
  };
  const occupies = (x, y, ignore) =>
    pieces.some((p) => p.id !== ignore && x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
  const tryMove = (p, sx, sy) => {
    const nx = p.x + sx;
    const ny = p.y + sy;
    if (nx < 0 || ny < 0 || nx + p.w > spec.w || ny + p.h > spec.h) return;
    for (let y = ny; y < ny + p.h; y++) for (let x = nx; x < nx + p.w; x++) if (occupies(x, y, p.id)) return;
    p.x = nx;
    p.y = ny;
    paint();
    const cart = pieces.find((q) => q.id === "cart");
    if (cart.x === exit.x && cart.y === exit.y) api.win();
  };
  paint();
  board.append(el(`<p class="muted">Swipe a block to slide it. Get the cart onto the gold exit.</p>`), wrap);
}
