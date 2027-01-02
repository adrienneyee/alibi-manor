import AudioSys from "./audio.js";
import { LEVELS, PIN_COLORS } from "./levels.js";
import {
  addTraySlot,
  applyUnscrew,
  canUnscrew,
  checkWin,
  completeFullBoxes,
  createSession,
  freePanel,
  hintPin,
  refreshBlocked,
  shuffleBoxes,
} from "./game.js";

const SAVE_KEY = "pin-picnic-save-v1";
const FILLS = {
  cream: "#f7ead8",
  butter: "#f3d7a1",
  blush: "#f3c4bc",
  mint: "#cfe3d2",
  sky: "#c9dcea",
  lilac: "#e0d0e4",
  peach: "#f0cbb6",
  wood: "#e2c09a",
  cocoa: "#c9a07a",
  rose: "#e8b3b0",
  foam: "#f4efe6",
};

const MARKS = {
  heart: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M8 13s-5-3.1-5-6.2C3 4.8 4.4 4 6 4c1 0 1.7.5 2 1.1C8.3 4.5 9 4 10 4c1.6 0 3 .8 3 2.8C13 9.9 8 13 8 13z"/></svg>',
  star: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M8 2.2 9.6 6h3.9l-3.1 2.4 1.2 3.8L8 10.2 4.4 12.2 5.6 8.4 2.5 6h3.9z"/></svg>',
  leaf: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M3 12c6 1 9-3 10-9-6 1-10 4-10 9zm1.2-.8c1.6-2.4 3.8-4 6.6-5"/></svg>',
  drop: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M8 2.4S3.8 7 3.8 9.6A4.2 4.2 0 0 0 8 13.8a4.2 4.2 0 0 0 4.2-4.2C12.2 7 8 2.4 8 2.4z"/></svg>',
  moon: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M10.6 2.4A5.8 5.8 0 1 0 13.6 12 4.8 4.8 0 0 1 10.6 2.4z"/></svg>',
  dot: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.1" fill="currentColor"/></svg>',
};

const app = document.getElementById("app");
let save = loadSave();
let session = null;
let busy = false;
let hintId = null;

AudioSys.setMuted(!save.sound);

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (raw && typeof raw === "object") {
      return {
        unlocked: Math.max(1, raw.unlocked || 1),
        completed: Array.isArray(raw.completed) ? raw.completed : [],
        sound: !!raw.sound,
        lastLevel: raw.lastLevel || 1,
      };
    }
  } catch {
    /* ignore broken saves */
  }
  return { unlocked: 1, completed: [], sound: false, lastLevel: 1 };
}

function persist() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

function buzz(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

function show(html) {
  app.innerHTML = html;
}

function homeScreen() {
  session = null;
  const next = Math.min(save.unlocked, LEVELS.length);
  show(`
    <section class="screen home">
      <div class="brand">
        <p class="brand-kicker">A quiet picnic game</p>
        <h1>Pin Picnic</h1>
        <p>Tap the coloured pins, fill the trays, and take little toys apart. No timers. No rush.</p>
        <div class="hero-toy" aria-hidden="true">
          <div class="roof"></div>
          <div class="body"><div class="door"></div></div>
          <span class="pin" style="left:78px;top:86px;background:#e9897e"></span>
          <span class="pin" style="left:114px;top:86px;background:#e9897e"></span>
          <span class="pin" style="left:96px;top:28px;background:#e8b86d"></span>
        </div>
      </div>
      <div class="stack">
        <button class="btn primary" data-go="play" data-level="${next}">Continue · ${LEVELS[next - 1].name}</button>
        <button class="btn" data-go="levels">Picnic shelf</button>
        <button class="btn" data-go="collection">Unbuilt keepsakes</button>
        <button class="btn ghost" data-go="howto">How to play</button>
      </div>
    </section>
  `);
}

function levelsScreen() {
  const chips = LEVELS.map((level) => {
    const locked = level.id > save.unlocked;
    const done = save.completed.includes(level.id);
    return `<button class="level-chip ${locked ? "locked" : ""} ${done ? "done" : ""}" data-go="play" data-level="${level.id}" ${locked ? "disabled" : ""}>
      <strong>${level.id}</strong>
      <span>${done ? "Unbuilt" : locked ? "Soon" : "Open"}</span>
    </button>`;
  }).join("");
  show(`
    <section class="screen">
      <div class="topbar">
        <button class="icon-btn" data-go="home" aria-label="Back">‹</button>
        <h2>Picnic shelf</h2>
        <span class="icon-btn" style="visibility:hidden"></span>
      </div>
      <div class="level-grid">${chips}</div>
    </section>
  `);
}

function collectionScreen() {
  const cards = LEVELS.map((level) => {
    const done = save.completed.includes(level.id);
    return `<article class="keepsake ${done ? "" : "locked"}">
      <strong>${done ? level.name : "Still packed"}</strong>
      <span>${done ? "Unbuilt and saved" : "Finish this picnic toy"}</span>
    </article>`;
  }).join("");
  show(`
    <section class="screen">
      <div class="topbar">
        <button class="icon-btn" data-go="home" aria-label="Back">‹</button>
        <h2>Keepsakes</h2>
        <span class="icon-btn" style="visibility:hidden"></span>
      </div>
      <div class="collection">${cards}</div>
    </section>
  `);
}

function howtoScreen() {
  show(`
    <section class="screen">
      <div class="topbar">
        <button class="icon-btn" data-go="home" aria-label="Back">‹</button>
        <h2>How to play</h2>
        <span class="icon-btn" style="visibility:hidden"></span>
      </div>
      <div class="howto">
        <p>Tap a free pin to unscrew it. Covered pins wait until the piece above them comes away.</p>
        <p>Pins fly into a tray of the same colour. Three matching pins finish the tray, and a new one slides in.</p>
        <p>If a colour tray is not out yet, the pin waits in the little holding tray.</p>
        <p>When every pin is gone from a piece, that piece tumbles away. Take the whole toy apart to finish.</p>
        <p>If the holding tray fills, you can add a free slot, shuffle the colour trays, or try the toy again. Nothing is lost.</p>
      </div>
    </section>
  `);
}

function startLevel(id) {
  const level = LEVELS.find((item) => item.id === id) || LEVELS[0];
  save.lastLevel = level.id;
  persist();
  session = createSession(level);
  busy = false;
  hintId = null;
  renderPlay();
}

function pinMark(color) {
  const meta = PIN_COLORS[color];
  return MARKS[meta.mark] || MARKS.dot;
}

function renderPlay(overlay = "") {
  if (!session) return homeScreen();
  const level = session.level;
  show(`
    <section class="screen play" style="position:relative">
      <div class="topbar">
        <button class="icon-btn" data-go="levels" aria-label="Shelf">‹</button>
        <h2>${level.id}. ${level.name}</h2>
        <button class="icon-btn" data-act="sound" aria-label="Sound">${save.sound ? "♪" : "♩"}</button>
      </div>
      <div class="boxes" id="boxes"></div>
      <div class="tray" id="tray"></div>
      <div class="board-wrap"><div class="board" id="board"></div></div>
      <div class="topbar" style="min-height:46px">
        <button class="btn ghost" data-act="hint">Hint</button>
        <button class="btn ghost" data-act="retry">Retry</button>
      </div>
      <div class="play-foot">${level.blurb}</div>
      ${overlay}
    </section>
  `);
  paintBoxes();
  paintTray();
  requestAnimationFrame(() => paintBoard());
}

function layoutBoard() {
  const board = document.getElementById("board");
  const w = board.clientWidth;
  const h = board.clientHeight;
  const scale = Math.min(w / 100, h / 112);
  const ox = (w - 100 * scale) / 2;
  const oy = (h - 112 * scale) / 2;
  return { board, scale, ox, oy };
}

function paintBoard() {
  const { board, scale, ox, oy } = layoutBoard();
  refreshBlocked(session);
  board.innerHTML = "";
  for (const panel of session.panels) {
    if (!panel.alive) continue;
    const el = document.createElement("div");
    el.className = `panel ${panel.shape}`;
    el.dataset.panel = panel.id;
    el.style.left = `${ox + panel.x * scale}px`;
    el.style.top = `${oy + panel.y * scale}px`;
    el.style.width = `${panel.w * scale}px`;
    el.style.height = `${panel.h * scale}px`;
    el.style.background = FILLS[panel.fill] || panel.fill;
    el.style.zIndex = String(panel.layer * 10);
    el.innerHTML = faceMarkup(panel.face);
    board.appendChild(el);
  }
  for (const pin of session.pins) {
    if (pin.removed) continue;
    const btn = document.createElement("button");
    btn.className = `pin ${pin.blocked ? "blocked" : ""} ${hintId === pin.id ? "hint" : ""}`;
    btn.dataset.pin = String(pin.id);
    btn.setAttribute("aria-label", `${pin.color} pin`);
    btn.style.left = `${ox + pin.x * scale - 23}px`;
    btn.style.top = `${oy + pin.y * scale - 23}px`;
    btn.style.zIndex = String(pin.layer * 10 + 5);
    const meta = PIN_COLORS[pin.color];
    btn.innerHTML = `<span class="pin-head" style="background:${meta.fill};color:${meta.ink}">${pinMark(pin.color)}</span>`;
    board.appendChild(btn);
  }
}

function faceMarkup(face) {
  if (face === "door") return `<div class="face"><div style="position:absolute;left:50%;bottom:12%;width:22%;height:34%;transform:translateX(-50%);border-radius:12px 12px 6px 6px;background:rgba(90,67,54,.16)"></div></div>`;
  if (face === "eyes") return `<div class="face"><i style="position:absolute;left:28%;top:38%;width:10%;height:10%;border-radius:50%;background:#5a4336"></i><i style="position:absolute;right:28%;top:38%;width:10%;height:10%;border-radius:50%;background:#5a4336"></i></div>`;
  if (face === "window") return `<div class="face"><div style="position:absolute;left:28%;top:28%;width:44%;height:34%;border-radius:10px;background:rgba(255,255,255,.45)"></div></div>`;
  if (face === "stripe") return `<div class="face"><div style="position:absolute;left:12%;right:12%;top:46%;height:10%;border-radius:8px;background:rgba(255,255,255,.35)"></div></div>`;
  if (face === "star" || face === "flower" || face === "heart" || face === "moon" || face === "note") {
    return `<div class="face" style="display:grid;place-items:center;color:rgba(90,67,54,.28);font-size:22px">${face === "heart" ? "♥" : face === "moon" ? "☾" : face === "note" ? "♪" : "✿"}</div>`;
  }
  if (face === "clock") return `<div class="face"><div style="position:absolute;left:50%;top:22%;width:2px;height:28%;background:#5a4336;transform:translateX(-50%)"></div></div>`;
  return `<div class="face"></div>`;
}

function paintBoxes() {
  const root = document.getElementById("boxes");
  if (!root) return;
  root.innerHTML = session.boxes
    .map((box, index) => {
      if (!box) return `<div class="box empty" data-box="${index}"></div>`;
      const meta = PIN_COLORS[box.color];
      const slots = [0, 1, 2]
        .map((i) => {
          const pin = box.pins[i];
          return pin
            ? `<span class="slot mini-pin" style="background:${PIN_COLORS[pin.color].fill}"></span>`
            : `<span class="slot"></span>`;
        })
        .join("");
      return `<div class="box" data-box="${index}"><span class="lid" style="background:${meta.fill}"></span>${slots}</div>`;
    })
    .join("");
}

function paintTray() {
  const root = document.getElementById("tray");
  if (!root) return;
  root.innerHTML = session.tray
    .map((pin) =>
      pin
        ? `<span class="slot mini-pin" style="background:${PIN_COLORS[pin.color].fill}"></span>`
        : `<span class="slot"></span>`
    )
    .join("");
}

function flyPin(fromEl, toEl, color) {
  return new Promise((resolve) => {
    const start = fromEl.getBoundingClientRect();
    const end = toEl.getBoundingClientRect();
    const ghost = document.createElement("div");
    ghost.className = "flying";
    ghost.style.background = PIN_COLORS[color].fill;
    ghost.style.left = `${start.left + start.width / 2 - 14}px`;
    ghost.style.top = `${start.top + start.height / 2 - 14}px`;
    document.body.appendChild(ghost);
    const dx = end.left + end.width / 2 - (start.left + start.width / 2);
    const dy = end.top + end.height / 2 - (start.top + start.height / 2);
    ghost.animate(
      [
        { transform: "translate(0,0) rotate(0deg) scale(1)" },
        { transform: `translate(${dx}px, ${dy}px) rotate(240deg) scale(0.86)` },
      ],
      { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" }
    ).onfinish = () => {
      ghost.remove();
      resolve();
    };
  });
}

function fallPanel(panelId) {
  return new Promise((resolve) => {
    const el = document.querySelector(`[data-panel="${panelId}"]`);
    if (!el) {
      const panel = session && session.panels.find((item) => item.id === panelId);
      if (panel) panel.falling = false;
      return resolve();
    }
    AudioSys.fall();
    el.animate(
      [
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: `translate(${(Math.random() * 40 - 20).toFixed(1)}px, 180px) rotate(${(Math.random() * 28 - 14).toFixed(1)}deg)`, opacity: 0 },
      ],
      { duration: 620, easing: "cubic-bezier(.2,.7,.2,1)" }
    ).onfinish = () => {
      const panel = session && session.panels.find((item) => item.id === panelId);
      if (panel) panel.falling = false;
      el.remove();
      resolve();
    };
  });
}

async function onPin(pinId) {
  if (!session || busy || session.won) return;
  AudioSys.unlock();
  const pin = session.pins.find((item) => item.id === pinId);
  if (!pin || pin.removed) return;
  if (pin.blocked) {
    AudioSys.blocked();
    buzz(8);
    return;
  }
  const check = canUnscrew(session, pinId);
  if (!check.ok && check.reason === "overflow") {
    session.overflow = true;
    renderPlay(overflowCard());
    return;
  }
  if (!check.ok) return;

  busy = true;
  hintId = null;
  const pinEl = document.querySelector(`[data-pin="${pinId}"]`);
  AudioSys.unscrew();
  buzz(12);
  if (pinEl) {
    await pinEl.querySelector(".pin-head").animate(
      [
        { transform: "rotate(0deg) scale(1)" },
        { transform: "rotate(220deg) scale(1.12)" },
        { transform: "rotate(420deg) scale(0.7)" },
      ],
      { duration: 280, easing: "ease-in" }
    ).finished;
    pinEl.style.visibility = "hidden";
  }

  const result = applyUnscrew(session, pinId);
  const destEl =
    result.dest.type === "box"
      ? document.querySelector(`[data-box="${session.boxes.indexOf(result.dest.box)}"]`)
      : document.querySelectorAll("#tray .slot")[result.dest.slot];
  if (pinEl && destEl) await flyPin(pinEl, destEl, pin.color);
  if (result.dest.type === "box") AudioSys.land();
  else AudioSys.tray();

  const completed = completeFullBoxes(session);
  if (completed.length) {
    AudioSys.box();
    buzz([16, 30, 16]);
  }
  paintBoxes();
  paintTray();
  document.querySelectorAll(".box").forEach((box, i) => {
    if (completed.some((item) => item.index === i)) box.classList.add("pop");
  });

  if (result.panelFreed) {
    freePanel(session, result.panel.id);
    await fallPanel(result.panel.id);
  } else {
    refreshBlocked(session);
  }

  paintBoard();
  if (checkWin(session)) {
    await finishLevel();
  }
  busy = false;
}

async function finishLevel() {
  const id = session.level.id;
  if (!save.completed.includes(id)) save.completed.push(id);
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, id + 1));
  persist();
  AudioSys.win();
  buzz([20, 40, 20, 40, 30]);
  const next = LEVELS.find((level) => level.id === id + 1);
  renderPlay(`
    <div class="overlay">
      <div class="card">
        <h3>All unbuilt</h3>
        <p>${session.level.name} is resting in your keepsake shelf.</p>
        <div class="stack">
          ${next ? `<button class="btn primary" data-go="play" data-level="${next.id}">Next toy</button>` : ""}
          <button class="btn" data-go="collection">See keepsakes</button>
          <button class="btn ghost" data-go="levels">Picnic shelf</button>
        </div>
      </div>
    </div>
  `);
}

function overflowCard() {
  return `
    <div class="overlay">
      <div class="card">
        <h3>Tray is full</h3>
        <p>No hurry. Add a free slot, shuffle the colour trays, or try this toy again.</p>
        <div class="stack">
          <button class="btn primary" data-act="slot">Extra slot</button>
          <button class="btn" data-act="shuffle">Shuffle trays</button>
          <button class="btn ghost" data-act="retry">Try again</button>
        </div>
      </div>
    </div>
  `;
}

app.addEventListener("click", (event) => {
  const go = event.target.closest("[data-go]");
  if (go) {
    AudioSys.unlock();
    AudioSys.tap();
    const dest = go.dataset.go;
    if (dest === "home") homeScreen();
    if (dest === "levels") levelsScreen();
    if (dest === "collection") collectionScreen();
    if (dest === "howto") howtoScreen();
    if (dest === "play") startLevel(Number(go.dataset.level || save.lastLevel || 1));
    return;
  }

  const pin = event.target.closest("[data-pin]");
  if (pin) {
    onPin(Number(pin.dataset.pin));
    return;
  }

  const act = event.target.closest("[data-act]");
  if (!act) return;
  AudioSys.unlock();
  if (act.dataset.act === "sound") {
    save.sound = !save.sound;
    AudioSys.setMuted(!save.sound);
    persist();
    renderPlay(session && session.won ? "" : session && session.overflow ? overflowCard() : "");
  }
  if (act.dataset.act === "hint" && session) {
    const pinHint = hintPin(session);
    hintId = pinHint ? pinHint.id : null;
    paintBoard();
  }
  if (act.dataset.act === "retry" && session) startLevel(session.level.id);
  if (act.dataset.act === "slot" && session) {
    addTraySlot(session);
    renderPlay();
  }
  if (act.dataset.act === "shuffle" && session) {
    shuffleBoxes(session);
    renderPlay();
  }
});

window.addEventListener("resize", () => {
  if (session && document.getElementById("board")) paintBoard();
});

document.addEventListener(
  "gesturestart",
  (event) => {
    event.preventDefault();
  },
  { passive: false }
);

document.addEventListener(
  "touchmove",
  (event) => {
    if (session && !event.target.closest(".level-grid, .collection, .howto")) event.preventDefault();
  },
  { passive: false }
);

homeScreen();
