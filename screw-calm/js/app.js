import AudioSys from "./audio.js";
import { LEVELS, PIN_COLORS } from "./levels.js";
import {
  addTraySlot,
  applyUnscrew,
  canUnscrew,
  checkWin,
  completeFullBoxes,
  createSession,
  freePart,
  hintScrew,
  magnetPull,
  shuffleBoxes,
  snapshot,
  undo,
  unlockBox,
} from "./game.js";
import { createPicnicScene } from "./scene.js";

const SAVE_KEY = "pin-picnic-save-v2";
const app = document.getElementById("app");
let save = loadSave();
let session = null;
let sceneApi = null;
let busy = false;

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
        coins: raw.coins || 0,
      };
    }
  } catch {
    /* ignore broken saves */
  }
  return { unlocked: 1, completed: [], sound: false, lastLevel: 1, coins: 0 };
}

function persist() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

function buzz(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

function show(html) {
  if (sceneApi) {
    sceneApi.dispose();
    sceneApi = null;
  }
  app.innerHTML = html;
}

function homeScreen() {
  session = null;
  const next = Math.min(Math.max(1, save.lastLevel || 1), save.unlocked, LEVELS.length);
  show(`
    <section class="screen home">
      <div class="brand">
        <p class="brand-kicker">A quiet 3D picnic</p>
        <h1>Pin Picnic</h1>
        <p>Turn the toy, tap the coloured screws, and take it apart. No timers. No rush.</p>
        <div class="hero-toy" aria-hidden="true">
          <div class="roof"></div>
          <div class="body"><div class="door"></div></div>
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
        <p>Drag to turn the toy. Pinch to zoom. Screws sit on every side, including the back and underside.</p>
        <p>Tap a free screw to unscrew it. A covered screw waits until the part above it falls away.</p>
        <p>Screws fly into a toolbox of the same colour. Three matching screws finish the box.</p>
        <p>If that colour is not out yet, the screw waits in the holding row.</p>
        <p>If the holding row fills, add a free slot, shuffle the boxes, or try the toy again.</p>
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
  renderPlay();
}

function renderPlay(overlay = "") {
  if (!session) return homeScreen();
  const upcoming = LEVELS.filter((level) => level.id >= session.level.id).slice(0, 5);
  show(`
    <section class="screen play" style="position:relative">
      <div class="play-top">
        <button class="pause-btn" data-act="pause" aria-label="Pause">❚❚</button>
        <h2 class="level-title">LEVEL ${session.level.id}</h2>
        <div class="coin-pill"><span class="coin-dot"></span><b id="coin-count">${save.coins}</b></div>
      </div>
      <div class="level-strip">
        ${upcoming
          .map(
            (level) =>
              `<span class="level-mini ${level.id === session.level.id ? "current" : ""}">${level.id}</span>`
          )
          .join("")}
      </div>
      <div class="boxes" id="boxes"></div>
      <div class="tray" id="tray"></div>
      <div class="progress-pill" id="progress">0/${session.screws.length}</div>
      <div class="stage">
        <canvas id="toy"></canvas>
        <label class="zoom">
          <input id="zoom" type="range" min="0" max="100" value="55" />
        </label>
        <div class="bag-note" id="bag-note">A little picnic parcel…</div>
      </div>
      <div class="booster-tray">
        <button class="booster" data-act="drill" title="Drill">Drill</button>
        <button class="booster" data-act="magnet" title="Magnet">Magnet</button>
        <button class="booster" data-act="shuffle" title="Shuffle">Brush</button>
        <button class="booster locked" data-act="undo" title="Undo">Undo</button>
      </div>
      ${overlay}
    </section>
  `);
  paintBoxes();
  paintTray();
  const canvas = document.getElementById("toy");
  sceneApi = createPicnicScene(canvas, {
    onScrew: (id) => onScrew(id),
    onReveal: () => {
      const note = document.getElementById("bag-note");
      if (note) note.remove();
    },
  });
  sceneApi.build(session);
  sceneApi.setZoom(0.55);
  const zoom = document.getElementById("zoom");
  if (zoom) zoom.addEventListener("input", () => sceneApi && sceneApi.setZoom(Number(zoom.value) / 100));
  paintProgress();
  requestAnimationFrame(() => sceneApi && sceneApi.resize());
  setTimeout(() => document.getElementById("bag-note")?.remove(), 1600);
  window.__pinPicnic = {
    session,
    rotate: (dx, dy) => sceneApi && sceneApi.rotateBy(dx, dy),
    unscrew: (id) => onScrew(id),
    openScrews: () => session.screws.filter((item) => !item.removed && !item.blocked).map((item) => item.id),
  };
}

function paintProgress() {
  const el = document.getElementById("progress");
  if (!el || !session) return;
  const done = session.screws.filter((item) => item.removed).length;
  el.textContent = `${done}/${session.screws.length}`;
}

function paintBoxes() {
  const root = document.getElementById("boxes");
  if (!root || !session) return;
  root.innerHTML = session.boxes
    .map((box, index) => {
      if (session.locked[index]) {
        return `<button class="toolbox locked" data-act="unlock" data-slot="${index}" aria-label="Unlock toolbox"><span class="plus">+</span></button>`;
      }
      if (!box) return `<div class="toolbox empty" data-box="${index}"></div>`;
      const meta = PIN_COLORS[box.color];
      const slots = [0, 1, 2]
        .map((i) => {
          const pin = box.screws[i];
          return pin
            ? `<span class="hole filled" style="background:${PIN_COLORS[pin.color].fill}"></span>`
            : `<span class="hole"></span>`;
        })
        .join("");
      const closed = box.screws.length >= 3 ? "closed" : "";
      return `<div class="toolbox ${closed}" data-box="${index}" style="--rim:${meta.fill}"><span class="handle left"></span><span class="handle right"></span><div class="holes tri">${slots}</div></div>`;
    })
    .join("");
}

function paintTray() {
  const root = document.getElementById("tray");
  if (!root || !session) return;
  root.innerHTML = session.tray
    .map((pin) =>
      pin
        ? `<span class="hole filled" style="background:${PIN_COLORS[pin.color].fill}"></span>`
        : `<span class="hole"></span>`
    )
    .join("");
}

async function onScrew(screwId) {
  if (!session || busy || session.won || !sceneApi) return;
  AudioSys.unlock();
  const screw = session.screws.find((item) => item.id === screwId);
  if (!screw || screw.removed) return;
  sceneApi.refreshBlocked();
  if (screw.blocked && !session.drill) {
    AudioSys.blocked();
    buzz(8);
    return;
  }
  const check = canUnscrew(session, screwId);
  if (!check.ok && check.reason === "overflow") {
    session.overflow = true;
    renderPlay(overflowCard());
    return;
  }
  if (!check.ok) return;

  busy = true;
  snapshot(session);
  AudioSys.unscrew();
  buzz(12);
  showTouchRing(screwId);
  await sceneApi.unscrewVisual(screwId);
  const result = applyUnscrew(session, screwId);
  flyDisc(screw, result.dest);
  if (result.dest.type === "box") AudioSys.land();
  else AudioSys.tray();
  const completed = completeFullBoxes(session);
  if (completed.length) {
    AudioSys.box();
    buzz([16, 30, 16]);
  }
  paintBoxes();
  paintTray();
  paintProgress();
  if (result.partFreed) {
    const cluster = result.part.cluster;
    const group = cluster
      ? session.parts.filter((part) => part.cluster === cluster && part.alive)
      : [result.part];
    const ready = group.every((part) => part.screwIds.every((id) => session.screws.find((screw) => screw.id === id).removed));
    const falling = ready ? group : [result.part];
    falling.forEach((part) => {
      freePart(session, part.id);
      sceneApi.dropPart(part.id);
    });
    AudioSys.fall();
  }
  sceneApi.refreshBlocked();
  if (checkWin(session)) await finishLevel();
  busy = false;
}

function showTouchRing(screwId) {
  const point = sceneApi && sceneApi.screwPoint(screwId);
  if (!point) return;
  const ring = document.createElement("div");
  ring.className = "touch-ring";
  ring.style.left = `${point.x}px`;
  ring.style.top = `${point.y}px`;
  document.body.appendChild(ring);
  setTimeout(() => ring.remove(), 280);
}

function flyDisc(screw, dest) {
  const from = sceneApi && sceneApi.screwPoint(screw.id);
  const target =
    dest.type === "box"
      ? document.querySelector(`[data-box="${session.boxes.indexOf(dest.box)}"]`)
      : document.querySelectorAll("#tray .hole")[dest.slot];
  if (!from || !target) return;
  const to = target.getBoundingClientRect();
  const disc = document.createElement("div");
  disc.className = "fly-disc";
  disc.style.background = PIN_COLORS[screw.color].fill;
  disc.style.left = `${from.x - 12}px`;
  disc.style.top = `${from.y - 12}px`;
  document.body.appendChild(disc);
  disc.animate(
    [
      { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1 },
      { transform: `translate(${to.left + to.width / 2 - from.x}px, ${to.top + to.height / 2 - from.y}px) rotate(220deg) scale(0.7)`, opacity: 0.9 },
    ],
    { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }
  ).onfinish = () => disc.remove();
}

async function finishLevel() {
  const id = session.level.id;
  if (!save.completed.includes(id)) save.completed.push(id);
  save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, id + 1));
  save.coins += 10;
  persist();
  AudioSys.win();
  buzz([16, 24, 16]);
  const next = LEVELS.find((level) => level.id === id + 1);
  setTimeout(() => {
    if (next) startLevel(next.id);
    else levelsScreen();
  }, 700);
}

function overflowCard() {
  return `
    <div class="overlay">
      <div class="card">
        <h3>Holding row is full</h3>
        <p>No hurry. Add a free slot, shuffle the toolboxes, or try this toy again.</p>
        <div class="stack">
          <button class="btn primary" data-act="slot">Extra slot</button>
          <button class="btn" data-act="shuffle">Shuffle boxes</button>
            <button class="btn" data-act="undo">Undo</button>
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
  const act = event.target.closest("[data-act]");
  if (!act || !session) return;
  AudioSys.unlock();
  if (act.dataset.act === "sound") {
    save.sound = !save.sound;
    AudioSys.setMuted(!save.sound);
    persist();
    renderPlay(session.overflow ? overflowCard() : "");
  }
  if (act.dataset.act === "hint" && sceneApi) {
    const hint = hintScrew(session);
    sceneApi.setHint(hint ? hint.id : null);
  }
  if (act.dataset.act === "retry") startLevel(session.level.id);
  if (act.dataset.act === "slot") {
    addTraySlot(session);
    renderPlay();
  }
  if (act.dataset.act === "shuffle") {
    shuffleBoxes(session);
    renderPlay();
  }
  if (act.dataset.act === "unlock") {
    unlockBox(session, Number(act.dataset.slot));
    paintBoxes();
    paintTray();
    paintProgress();
  }
  if (act.dataset.act === "drill") session.drill = true;
  if (act.dataset.act === "magnet") {
    snapshot(session);
    magnetPull(session);
    sceneApi && sceneApi.refreshBlocked();
    session.parts.forEach((part) => {
      if (part.alive && part.screwIds.every((id) => session.screws.find((screw) => screw.id === id).removed)) {
        freePart(session, part.id);
        sceneApi && sceneApi.dropPart(part.id);
      }
    });
    paintBoxes();
    paintTray();
    paintProgress();
    if (checkWin(session)) finishLevel();
  }
  if (act.dataset.act === "undo" && undo(session)) renderPlay();
  if (act.dataset.act === "pause") {
    const play = document.querySelector(".play");
    if (play && !play.querySelector(".overlay")) {
      play.insertAdjacentHTML(
        "beforeend",
        `<div class="overlay"><div class="card"><h3>Paused</h3><div class="stack"><button class="btn primary" data-act="resume">Keep playing</button><button class="btn" data-act="sound">${save.sound ? "Sound on" : "Sound off"}</button><button class="btn ghost" data-go="levels">Picnic shelf</button></div></div></div>`
      );
    }
  }
  if (act.dataset.act === "resume") renderPlay();
});

document.addEventListener("gesturestart", (event) => event.preventDefault(), { passive: false });

homeScreen();
