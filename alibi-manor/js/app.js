import {
  clueHolds,
  forcedNext,
  formatClue,
  isOccupiable,
  murdererFromPlacement,
  placementLegal,
  roomAt,
} from "./engine.js";
import { PUZZLES, PUZZLES_BY_LEVEL } from "./puzzles.js";

const STORE = "alibi-manor:v2";
const COLORS = ["#b55248", "#2f6f62", "#3d5f96", "#8a6424", "#6b5288", "#2c6a82", "#9a5438", "#4d6a38", "#8a4a64"];

const FURN_SVG = {
  chair: `<svg viewBox="0 0 32 32"><rect x="8" y="14" width="16" height="8" rx="2" fill="#c9843a"/><rect x="9" y="8" width="14" height="7" rx="2" fill="#3f7f78"/><rect x="9" y="22" width="3" height="6" fill="#6b4420"/><rect x="20" y="22" width="3" height="6" fill="#6b4420"/></svg>`,
  couch: `<svg viewBox="0 0 32 32"><rect x="4" y="13" width="24" height="10" rx="3" fill="#8d4d78"/><rect x="5" y="9" width="22" height="7" rx="2" fill="#b56b96"/><rect x="4" y="22" width="4" height="5" fill="#5a304c"/><rect x="24" y="22" width="4" height="5" fill="#5a304c"/></svg>`,
  bed: `<svg viewBox="0 0 32 32"><rect x="4" y="12" width="24" height="12" rx="2" fill="#5d86b5"/><rect x="5" y="9" width="8" height="6" rx="1" fill="#f4f0e6"/><rect x="4" y="22" width="24" height="3" fill="#3d5a78"/></svg>`,
  carpet: `<svg viewBox="0 0 32 32"><rect x="4" y="8" width="24" height="16" rx="2" fill="#c45c4a"/><rect x="7" y="11" width="18" height="10" rx="1" fill="#e08a62"/></svg>`,
  table: `<svg viewBox="0 0 32 32"><rect x="5" y="10" width="22" height="10" rx="1" fill="#8a5a32"/><rect x="7" y="20" width="3" height="7" fill="#5c3a1e"/><rect x="22" y="20" width="3" height="7" fill="#5c3a1e"/></svg>`,
  shelf: `<svg viewBox="0 0 32 32"><rect x="6" y="6" width="20" height="20" fill="#4d6274"/><rect x="8" y="9" width="16" height="3" fill="#d7a15a"/><rect x="8" y="15" width="16" height="3" fill="#7eafc4"/><rect x="8" y="21" width="16" height="3" fill="#d9897a"/></svg>`,
  plant: `<svg viewBox="0 0 32 32"><rect x="12" y="20" width="8" height="7" rx="1" fill="#c4784a"/><circle cx="16" cy="13" r="7" fill="#3f8a58"/><circle cx="12" cy="15" r="4" fill="#6aaa62"/></svg>`,
  cupboard: `<svg viewBox="0 0 32 32"><rect x="7" y="5" width="18" height="22" rx="1" fill="#3f6d78"/><rect x="9" y="8" width="14" height="7" fill="#5b8d96"/><rect x="9" y="17" width="14" height="7" fill="#5b8d96"/><circle cx="20" cy="12" r="1" fill="#f0d7a2"/><circle cx="20" cy="21" r="1" fill="#f0d7a2"/></svg>`,
};

const ROOM_TINTS = [
  "#dcead4", "#f4d6d2", "#d4e4f4", "#f6ebc0", "#e6d8f0",
  "#d2ebe4", "#f6dcc6", "#d9def2", "#f0d4de", "#d8ead0",
];

function accentFor(puzzle, person) {
  if (!person || person.role === "victim") return "#5c5348";
  return COLORS[puzzle.people.indexOf(person) % COLORS.length];
}

const app = document.getElementById("app");
let tick = null;
let current = null;

function loadStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}");
  } catch {
    return {};
  }
}

function saveStore(data) {
  localStorage.setItem(STORE, JSON.stringify(data));
}

function progress() {
  const data = loadStore();
  data.solved = data.solved || {};
  data.games = data.games || {};
  data.settings = data.settings || { autoCross: true };
  return data;
}

function puzzleById(id) {
  return PUZZLES.find((p) => p.id === id);
}

function route() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  if (parts[0] === "howto") return renderHowto(parts[1]);
  if (parts[0] === "play" && parts[1]) return renderPlay(parts[1]);
  return renderHome();
}

function nav(path) {
  location.hash = path;
}

function fmtTime(ms) {
  const s = Math.floor((ms || 0) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function initials(name) {
  return name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

function victimOfPuzzle(puzzle) {
  return puzzle.people.find((p) => p.role === "victim");
}

function pickerLabel(person) {
  if (person.role === "victim") return `${person.name}<br/>Victim`;
  return person.name.split(" ")[0];
}

function renderHome() {
  stopTimer();
  current = null;
  const data = progress();
  const levels = [
    ["medium", "Medium", "9×9 · 6 people · direct room and furniture clues"],
    ["hard", "Hard", "9×9 · 7 people · two empty rows and columns"],
    ["expert", "Expert", "9×9 · 8 people · one empty row and column"],
    ["diabolical", "Diabolical", "9×9 · 9 people · sparse clues, deeper deduction"],
  ];
  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#/"><strong>Alibi Manor</strong><span>A logic mystery in a locked house</span></a>
        <div class="nav-actions"><a class="btn ghost" href="#/howto">How to play</a></div>
      </header>
      <section class="hero">
        <h1>Every guest has a place.<br/>Only one was alone with the victim.</h1>
        <p>Read the floor plan, weigh each alibi, and seat the household. No two people share a row or a column. The murderer is the only person who shared a room with the victim.</p>
      </section>
      ${levels.map(([id, label, blurb]) => {
        const list = PUZZLES_BY_LEVEL[id] || [];
        const solved = list.filter((p) => data.solved[p.id]).length;
        return `
          <section class="level-block">
            <div class="level-head"><h2><span class="badge ${id}">${label}</span></h2><span>${solved}/${list.length} closed · ${blurb}</span></div>
            <div class="case-grid">
              ${list.map((p) => {
                const done = data.solved[p.id];
                const saved = data.games[p.id];
                return `<button class="case-card ${id}" data-play="${p.id}">
                  <span><strong>${p.title}</strong><small>${p.size}×${p.size} · ${p.people.length} people · ${p.roomNames.length} rooms${saved && !done ? " · in progress" : ""}</small></span>
                  <span class="seal">${done ? "Closed" : "Open"}</span>
                </button>`;
              }).join("")}
            </div>
          </section>`;
      }).join("")}
    </div>`;
  app.querySelectorAll("[data-play]").forEach((btn) => {
    btn.addEventListener("click", () => nav("/play/" + btn.dataset.play));
  });
}

function objectLegendHtml() {
  const items = [
    ["chair", "Chair", "A person can sit here."],
    ["couch", "Couch", "A person can sit here."],
    ["bed", "Bed", "A person can sit here."],
    ["carpet", "Carpet", "A person can stand here."],
    ["table", "Table", "A person cannot stand here."],
    ["shelf", "Shelf", "A person cannot stand here."],
    ["plant", "Plant", "A person cannot stand here."],
    ["cupboard", "Cupboard", "A person cannot stand here."],
  ];
  const furniture = items.map(([id, name, rule]) => `
    <div class="object-card">
      <span class="object-icon" aria-hidden="true">${FURN_SVG[id]}</span>
      <strong>${name}</strong>
      <small>${rule}</small>
    </div>`).join("");
  return `
    <h2 id="objects">Objects</h2>
    <p>These are the icons drawn on the floor plan. Windows and doors sit on the walls, not in a square.</p>
    <div class="object-legend">
      ${furniture}
      <div class="object-card">
        <span class="object-icon wall-icon" aria-hidden="true"><i class="feature N"></i></span>
        <strong>Window</strong>
        <small>Pale bar on a wall. A person beside it stands on that square.</small>
      </div>
      <div class="object-card">
        <span class="object-icon wall-icon" aria-hidden="true"><i class="feature door N"></i></span>
        <strong>Door</strong>
        <small>Brass bar on a wall. A person beside it stands on that square.</small>
      </div>
    </div>`;
}

function renderHowto(section) {
  stopTimer();
  current = null;
  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <a class="brand" href="#/"><strong>Alibi Manor</strong><span>How to play</span></a>
        <div class="nav-actions"><a class="btn" href="#/">Cases</a></div>
      </header>
      <article class="howto">
        <h1>How to play</h1>
        <p>Alibi Manor is a placement mystery. Every case is a 9×9 house split into named rooms by thick walls. Put every person on exactly one square, then name the murderer.</p>
        <h2>The house</h2>
        <ul>
          <li>Thick lines are walls. Open edges are floor inside a room.</li>
          <li>People may stand on empty squares, chairs, couches, beds, or carpets.</li>
          <li>Tables, shelves, plants, and cupboards block a square.</li>
          <li>Windows and doors sit on walls. A person beside one occupies that square.</li>
          <li>Beside means orthogonally adjacent and in the same room.</li>
        </ul>
        ${objectLegendHtml()}
        <h2>The household</h2>
        <ul>
          <li>Each suspect and the victim occupy one square.</li>
          <li>No two people share a row or a column.</li>
          <li>If a case has more rows than people, a house note says how many rows and columns are empty.</li>
          <li>The victim’s square is never given. Deduce it with everyone else.</li>
        </ul>
        <h2>The alibis</h2>
        <ul>
          <li>Every clue is true in the finished house.</li>
          <li>Clues may name a room, furniture, a window, or another person.</li>
          <li>Harder cases use negations, counts, and relative positions such as directly north of.</li>
          <li>Each case has one solution, reachable by deduction.</li>
        </ul>
        <h2>The accusation</h2>
        <p>When every person is placed, accuse the murderer: the one person who was alone in a room with the victim.</p>
        <h2>Controls</h2>
        <ul>
          <li>Every clue stays on screen. Tap a clue row to select that person, then tap a square.</li>
          <li>Tap a placed person to select them. Tap their square again to lift them, or tap another square to move them.</li>
          <li>Use X marks or pencil marks for squares you have ruled out or are still weighing. Tick a clue when you have used it.</li>
          <li>Auto-cross marks follow the people on the board. Moving or lifting someone clears those marks. Undo reverses the last placement.</li>
          <li>Hint shows one forced next square, or the clue to look at. Restart clears the case after you confirm.</li>
        </ul>
      </article>
    </div>`;
  if (section === "objects") {
    document.getElementById("objects")?.scrollIntoView({ block: "start" });
  }
}

function emptyGame(puzzle) {
  return {
    selected: puzzle.people.find((p) => p.role === "suspect").id,
    mode: "place",
    placements: {},
    xmarks: {},
    pencils: {},
    struck: {},
    hintsUsed: 0,
    hint: null,
    elapsed: 0,
    undo: [],
    message: "",
    messageKind: "",
    accused: null,
    revealed: false,
    modal: "",
  };
}

function snapshot(game) {
  return {
    placements: JSON.parse(JSON.stringify(game.placements)),
    xmarks: JSON.parse(JSON.stringify(game.xmarks)),
    pencils: JSON.parse(JSON.stringify(game.pencils)),
    struck: JSON.parse(JSON.stringify(game.struck || {})),
  };
}

function persistGame(puzzle, game) {
  const data = progress();
  data.games[puzzle.id] = {
    selected: game.selected,
    mode: game.mode === "erase" ? "place" : game.mode,
    placements: game.placements,
    xmarks: game.xmarks,
    pencils: game.pencils,
    struck: game.struck || {},
    hintsUsed: game.hintsUsed || 0,
    elapsed: game.elapsed,
    accused: game.accused,
    revealed: game.revealed,
  };
  saveStore(data);
}

function loadGame(puzzle) {
  const saved = progress().games[puzzle.id];
  const game = emptyGame(puzzle);
  if (saved) Object.assign(game, saved, { undo: [], message: "", messageKind: "", modal: "", hint: null });
  game.struck = game.struck || {};
  game.hintsUsed = game.hintsUsed || 0;
  stripStoredAutoMarks(puzzle, game);
  return game;
}

function stripStoredAutoMarks(puzzle, game) {
  if (!progress().settings.autoCross) return;
  const auto = autoMarks(puzzle, game);
  for (const key of Object.keys(game.xmarks || {})) {
    if (auto[key]) delete game.xmarks[key];
  }
}

function occupantAt(game, r, c) {
  return Object.entries(game.placements).find(([, pos]) => pos.r === r && pos.c === c)?.[0] || null;
}

function pushUndo(game) {
  game.undo.push(snapshot(game));
  if (game.undo.length > 80) game.undo.shift();
}

function autoMarks(puzzle, game) {
  const marks = {};
  if (!progress().settings.autoCross) return marks;
  for (const pos of Object.values(game.placements)) {
    for (let i = 0; i < puzzle.size; i++) {
      if (i !== pos.c && !occupantAt(game, pos.r, i)) marks[pos.r + "," + i] = true;
      if (i !== pos.r && !occupantAt(game, i, pos.c)) marks[i + "," + pos.c] = true;
    }
  }
  return marks;
}

function cluePanelHtml(puzzle, game) {
  const rows = puzzle.people.map((person) => {
    const clues = person.role === "victim"
      ? [{ text: `No alibi. The murderer is the only other person in the room with the victim, ${person.name}.`, key: person.id + ":v" }]
      : (person.clues || []).map((clue, index) => ({
          text: formatClue(puzzle, { ...clue, subject: person.id }, person.name.split(" ")[0]),
          key: person.id + ":" + index,
        }));
    if (!clues.length) clues.push({ text: "No personal note. Use the house and the other alibis.", key: person.id + ":none" });
    return `<div class="clue-row ${game.selected === person.id ? "active" : ""} ${game.hint && game.hint.personId === person.id ? "hinted" : ""}" data-person="${person.id}" style="--accent:${accentFor(puzzle, person)}">
      <button class="clue-who" data-person="${person.id}">
        <span class="dot" style="background:${accentFor(puzzle, person)}">${person.role === "victim" ? "V" : initials(person.name)}</span>
        <strong>${person.role === "victim" ? person.name : person.name.split(" ")[0]}</strong>
      </button>
      <div class="clue-lines">
        ${clues.map((clue) => `<button class="clue-line ${game.struck[clue.key] ? "struck" : ""} ${game.hint && game.hint.clueKey === clue.key ? "hinted" : ""}" data-person="${person.id}" data-clue="${clue.key}">
          <span>${clue.text}</span>
          <i data-strike="${clue.key}" aria-label="Mark clue used">${game.struck[clue.key] ? "✓" : "○"}</i>
        </button>`).join("")}
      </div>
    </div>`;
  }).join("");
  const notes = [
    "No two people share a row or a column.",
    "Nobody stands on a table, shelf, plant, or cupboard.",
    ...(puzzle.generalClues || []).map((clue) => formatClue(puzzle, clue)),
  ];
  const victim = victimOfPuzzle(puzzle);
  return `<section class="clue-panel">
    <div class="clue-panel-head"><h2>Clues</h2><span>${game.hintsUsed || 0} hint${game.hintsUsed === 1 ? "" : "s"}</span></div>
    <p class="victim-line">Victim: ${victim.name}, found alone with the murderer.</p>
    ${rows}
    <div class="clue-row house">
      <strong>House</strong>
      <div class="clue-lines">${notes.map((text, index) => {
        const key = "house:" + index;
        return `<button class="clue-line ${game.struck[key] ? "struck" : ""}" data-clue="${key}"><span>${text}</span><i data-strike="${key}">${game.struck[key] ? "✓" : "○"}</i></button>`;
      }).join("")}</div>
    </div>
  </section>`;
}

function renderPlay(id) {
  const puzzle = puzzleById(id);
  if (!puzzle) {
    nav("/");
    return;
  }
  const game = loadGame(puzzle);
  const started = Date.now() - game.elapsed;
  current = { puzzle, game, started };

  const draw = () => {
    game.elapsed = Date.now() - started;
    persistGame(puzzle, game);
    const data = progress();
    const allPlaced = puzzle.people.every((p) => game.placements[p.id]);
    app.innerHTML = `
      <div class="shell play">
        <header class="topbar">
          <a class="brand" href="#/"><strong>Alibi Manor</strong><span><span class="badge ${puzzle.difficulty}">${puzzle.difficulty}</span> · ${puzzle.size}×${puzzle.size}</span></a>
          <div class="nav-actions">
            <span class="timer" id="timer">${fmtTime(game.elapsed)}</span>
            <a class="btn ghost" href="#/howto">Rules</a>
            <a class="btn ghost" href="#/howto/objects">Legend</a>
          </div>
        </header>
        <div class="play-layout">
          <div class="play-main">
            <div class="play-head">
              <div>
                <h1>${puzzle.title}</h1>
                <div class="meta">${puzzle.roomNames.join(" · ")}</div>
              </div>
            </div>
            <div class="suspects">
              ${[...puzzle.people].sort((a, b) => (a.role === "victim" ? -1 : b.role === "victim" ? 1 : 0)).map((p) => `
                <button class="suspect ${p.role === "victim" ? "victim" : ""} ${game.selected === p.id ? "active" : ""} ${game.placements[p.id] ? "placed" : ""}" data-person="${p.id}" style="--accent:${accentFor(puzzle, p)}" aria-label="${p.role === "victim" ? p.name + ", Victim" : p.name}">
                  <span class="dot" style="background:${accentFor(puzzle, p)}">${p.role === "victim" ? "V" : initials(p.name)}</span>
                  <small>${pickerLabel(p)}</small>
                </button>`).join("")}
            </div>
            <div class="board-wrap" style="margin-top:8px">
              <div class="board dense" style="--n:${puzzle.size}">${boardHtml(puzzle, game)}${roomNameplatesHtml(puzzle)}</div>
            </div>
            <div class="room-key">${roomKeyHtml(puzzle)}</div>
          </div>
          <div class="play-side">
            ${cluePanelHtml(puzzle, game)}
          </div>
          <div class="play-tools">
            <div class="tools" style="margin-top:8px">
              <button class="tool ${game.mode === "place" ? "on" : ""}" data-mode="place">Place</button>
              <button class="tool ${game.mode === "x" ? "on" : ""}" data-mode="x">X mark</button>
              <button class="tool ${game.mode === "pencil" ? "on" : ""}" data-mode="pencil">Pencil</button>
              <button class="tool ${data.settings.autoCross ? "on" : ""}" data-autox>Auto X</button>
              <button class="tool" data-undo>Undo</button>
              <button class="tool ${game.mode === "erase" ? "on" : ""}" data-erase>Erase</button>
              <button class="tool" data-hint>Hint</button>
              <button class="tool" data-check>Check</button>
              <button class="tool" data-reveal>Reveal</button>
              <button class="tool" data-restart>Restart</button>
            </div>
            <p class="status ${game.messageKind}">${game.message || "Tap a clue to select that person, then tap a square."}</p>
            ${allPlaced ? `<button class="btn wax" data-accuse style="width:100%;margin-top:6px">Accuse the murderer</button>` : ""}
          </div>
        </div>
      </div>
      ${game.modal || ""}`;
    bindPlay(puzzle, game, draw);
    layoutRoomLabels(puzzle);
    requestAnimationFrame(() => layoutRoomLabels(puzzle));
  };

  stopTimer();
  tick = setInterval(() => {
    if (!current) return;
    current.game.elapsed = Date.now() - current.started;
    const el = document.getElementById("timer");
    if (el) el.textContent = fmtTime(current.game.elapsed);
    persistGame(current.puzzle, current.game);
  }, 1000);
  draw();
}

function boardHtml(puzzle, game) {
  const n = puzzle.size;
  const auto = autoMarks(puzzle, game);
  let html = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const room = roomAt(puzzle, r, c);
      const walls = [];
      if (r === 0 || roomAt(puzzle, r - 1, c) !== room) walls.push("wall-n");
      if (r === n - 1 || roomAt(puzzle, r + 1, c) !== room) walls.push("wall-s");
      if (c === 0 || roomAt(puzzle, r, c - 1) !== room) walls.push("wall-w");
      if (c === n - 1 || roomAt(puzzle, r, c + 1) !== room) walls.push("wall-e");
      const obj = puzzle.objects[r][c];
      const who = occupantAt(game, r, c);
      const person = who ? puzzle.people.find((p) => p.id === who) : null;
      const pencils = game.pencils[r + "," + c] || [];
      const hinted = game.hint && game.hint.cell && game.hint.cell.r === r && game.hint.cell.c === c;
      html += `<button class="cell pat-${room % 6} ${walls.join(" ")} ${hinted ? "hint-cell" : ""}" data-r="${r}" data-c="${c}" data-room="${room}" style="background-color:${ROOM_TINTS[room % ROOM_TINTS.length]}">
        ${obj ? `<span class="furn">${FURN_SVG[obj]}</span>` : ""}
        ${puzzle.windows.filter((f) => f.r === r && f.c === c).map((f) => `<i class="feature ${f.dir}"></i>`).join("")}
        ${puzzle.doors.filter((f) => f.r === r && f.c === c).map((f) => `<i class="feature door ${f.dir}"></i>`).join("")}
        ${!who && (game.xmarks[r + "," + c] || auto[r + "," + c]) ? `<span class="xmark ${!game.xmarks[r + "," + c] ? "auto" : ""}">×</span>` : ""}
        ${!who && pencils.length ? `<span class="pencils">${pencils.map((id) => `<i>${id === "victim" ? "V" : initials(puzzle.people.find((p) => p.id === id).name)}</i>`).join("")}</span>` : ""}
        ${person ? `<span class="token ${person.role === "victim" ? "role-victim" : "role-suspect"}" style="background:${accentFor(puzzle, person)}">${person.role === "victim" ? "V" : initials(person.name)}</span>` : ""}
      </button>`;
    }
  }
  return html;
}

function roomKeyHtml(puzzle) {
  return puzzle.roomNames.map((name, i) =>
    `<span data-room-key="${i}"><i class="pat-${i % 6}" style="background-color:${ROOM_TINTS[i % ROOM_TINTS.length]}"></i><b class="room-key-abbr" hidden></b>${name}</span>`
  ).join("");
}

function roomNameplatesHtml(puzzle) {
  return `<div class="room-nameplates" aria-hidden="true">${puzzle.roomNames.map((name, i) =>
    `<span class="room-nameplate" data-room="${i}">${name}</span>`
  ).join("")}</div>`;
}

function largestRoomRect(puzzle, roomId) {
  const n = puzzle.size;
  const height = Array(n).fill(0);
  let best = { r: 0, c: 0, w: 0, h: 1, area: 0 };
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      height[c] = puzzle.rooms[r][c] === roomId ? height[c] + 1 : 0;
    }
    const stack = [];
    for (let c = 0; c <= n; c++) {
      const h = c === n ? 0 : height[c];
      let start = c;
      while (stack.length && stack[stack.length - 1].h > h) {
        const top = stack.pop();
        const width = c - top.c;
        const area = top.h * width;
        const rectR = r - top.h + 1;
        const better =
          area > best.area ||
          (area === best.area && width > best.w) ||
          (area === best.area && width === best.w && rectR < best.r) ||
          (area === best.area && width === best.w && rectR === best.r && top.c < best.c);
        if (area > 0 && better) best = { r: rectR, c: top.c, w: width, h: top.h, area };
        start = top.c;
      }
      if (!stack.length || stack[stack.length - 1].h < h) stack.push({ c: start, h });
    }
  }
  return best;
}

function roomAbbreviation(name, used) {
  const words = name.split(/\s+/).filter(Boolean);
  const candidates = [];
  if (words.length > 1) candidates.push(words.map((w) => w[0]).join("").toUpperCase());
  const compact = name.replace(/\s+/g, "");
  candidates.push(compact.slice(0, 3));
  candidates.push(compact.slice(0, 4));
  candidates.push(compact.slice(0, 2).toUpperCase());
  for (const candidate of candidates) {
    if (candidate && !used.has(candidate.toLowerCase())) return candidate;
  }
  let i = 2;
  while (used.has((compact.slice(0, 3) + i).toLowerCase())) i++;
  return compact.slice(0, 3) + i;
}

function textFits(el) {
  if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) return false;
  const board = el.closest(".board");
  if (!board) return true;
  const plate = el.getBoundingClientRect();
  const box = board.getBoundingClientRect();
  return plate.left >= box.left - 0.5 && plate.right <= box.right + 0.5 && plate.top >= box.top - 0.5 && plate.bottom <= box.bottom + 0.5;
}

function tryLabel(plate, text, mode, maxSize, minSize) {
  plate.textContent = text;
  plate.classList.toggle("wrap", mode === "wrap");
  plate.classList.toggle("vert", mode === "vert");
  for (let size = maxSize; size >= minSize; size -= 0.5) {
    plate.style.fontSize = size + "px";
    if (textFits(plate)) return true;
  }
  return false;
}

function layoutRoomLabels(puzzle) {
  const board = app.querySelector(".board");
  if (!board) return;
  const platesLayer = board.querySelector(".room-nameplates");
  if (!platesLayer) return;
  const n = puzzle.size;
  const boardW = board.clientWidth;
  const boardH = board.clientHeight;
  if (!boardW || !boardH) return;
  const cellW = boardW / n;
  const cellH = boardH / n;
  const usedAbbr = new Set();
  const abbrByRoom = new Map();

  board.querySelectorAll(".cell.under-label, .cell.beside-label").forEach((cell) => {
    cell.classList.remove("under-label", "beside-label");
  });

  puzzle.roomNames.forEach((name, roomId) => {
    const plate = platesLayer.querySelector(`.room-nameplate[data-room="${roomId}"]`);
    if (!plate) return;
    const box = largestRoomRect(puzzle, roomId);
    const inset = Math.max(2, Math.round(cellW * 0.06));
    plate.classList.remove("wrap", "vert", "abbr");
    plate.style.writingMode = "";
    plate.style.left = `${(box.c / n) * 100}%`;
    plate.style.top = `${(box.r / n) * 100}%`;

    const maxSize = Math.max(11, Math.min(13.5, cellW * 0.3));
    const minSize = 10;
    let usedAbbrLabel = false;
    let vertical = false;

    const placeHorizontal = (lines) => {
      const height = Math.min(box.h * cellH - inset * 2, Math.max(cellH * 0.38, lines * (maxSize + 3)));
      plate.style.width = `${Math.max(12, box.w * cellW - inset * 2)}px`;
      plate.style.height = `${Math.max(12, height)}px`;
      plate.style.margin = `${inset}px`;
      plate.style.right = "";
      plate.style.bottom = "";
    };

    const placeVertical = () => {
      vertical = true;
      plate.style.width = `${Math.max(12, Math.min(cellW * 0.42, 18))}px`;
      plate.style.height = `${Math.max(12, box.h * cellH - inset * 2)}px`;
      plate.style.margin = `${inset}px`;
    };

    placeHorizontal(1);
    let fitted = tryLabel(plate, name, "nowrap", maxSize, minSize);
    if (!fitted && box.w === 1 && box.h > 1) {
      placeVertical();
      fitted = tryLabel(plate, name, "vert", maxSize, minSize);
    }
    if (!fitted) {
      vertical = false;
      placeHorizontal(2);
      fitted = tryLabel(plate, name, "wrap", maxSize, minSize);
    }
    if (!fitted && box.h > box.w) {
      placeVertical();
      fitted = tryLabel(plate, name, "vert", maxSize, minSize);
    }
    if (!fitted) {
      usedAbbrLabel = true;
      vertical = false;
      const abbr = roomAbbreviation(name, usedAbbr);
      usedAbbr.add(abbr.toLowerCase());
      abbrByRoom.set(roomId, abbr);
      placeHorizontal(1);
      plate.classList.add("abbr");
      if (!tryLabel(plate, abbr, "nowrap", maxSize, minSize)) {
        plate.style.fontSize = minSize + "px";
        plate.textContent = abbr;
      }
    }

    const mark = (r, c, cls) => {
      const cell = board.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
      if (cell) cell.classList.add(cls);
    };
    if (vertical) {
      for (let r = box.r; r < box.r + box.h; r++) mark(r, box.c, "beside-label");
    } else {
      const plateH = plate.offsetHeight + inset;
      const rows = Math.max(1, Math.ceil(plateH / cellH));
      for (let r = box.r; r < Math.min(box.r + rows, box.r + box.h); r++) {
        for (let c = box.c; c < box.c + box.w; c++) {
          if (puzzle.rooms[r][c] === roomId) mark(r, c, "under-label");
        }
      }
    }

    const key = app.querySelector(`[data-room-key="${roomId}"] .room-key-abbr`);
    if (key) {
      if (usedAbbrLabel) {
        key.hidden = false;
        key.textContent = abbrByRoom.get(roomId) + " = ";
      } else {
        key.hidden = true;
        key.textContent = "";
      }
    }
  });
}

function bindPlay(puzzle, game, redraw) {
  app.querySelectorAll("[data-person]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      if (event.target.closest("[data-strike]")) return;
      game.selected = btn.dataset.person;
      if (game.mode === "erase") game.mode = "place";
      redraw();
    });
  });
  app.querySelectorAll("[data-strike]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const key = btn.dataset.strike;
      game.struck = game.struck || {};
      if (game.struck[key]) delete game.struck[key];
      else game.struck[key] = true;
      redraw();
    });
  });
  app.querySelectorAll("[data-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      game.mode = btn.dataset.mode;
      redraw();
    });
  });
  app.querySelector("[data-autox]")?.addEventListener("click", () => {
    const data = progress();
    data.settings.autoCross = !data.settings.autoCross;
    saveStore(data);
    redraw();
  });
  app.querySelector("[data-undo]")?.addEventListener("click", () => {
    const snap = game.undo.pop();
    if (snap) {
      game.placements = snap.placements;
      game.xmarks = snap.xmarks;
      game.pencils = snap.pencils;
      game.struck = snap.struck || {};
      game.hint = null;
    }
    redraw();
  });
  app.querySelector("[data-erase]")?.addEventListener("click", () => {
    game.mode = "erase";
    game.message = "Tap a square to clear it.";
    game.messageKind = "";
    redraw();
  });
  app.querySelector("[data-hint]")?.addEventListener("click", () => {
    const hint = forcedNext(puzzle, game.placements);
    game.hintsUsed = (game.hintsUsed || 0) + 1;
    if (!hint) {
      game.hint = null;
      game.message = "Everyone who can be placed from here is already seated.";
      game.messageKind = "";
    } else if (hint.contradiction) {
      game.hint = null;
      game.message = "The current seats contradict a clue. Undo or move someone.";
      game.messageKind = "bad";
    } else if (hint.lookOnly) {
      const person = puzzle.people.find((p) => p.id === hint.personId);
      game.selected = hint.personId;
      game.hint = { personId: hint.personId, clueKey: hint.personId + ":" + hint.clueIndex };
      game.message = `Look at ${person.name.split(" ")[0]}'s clue.`;
      game.messageKind = "";
    } else {
      const person = puzzle.people.find((p) => p.id === hint.personId);
      game.selected = hint.personId;
      game.mode = "place";
      game.hint = hint;
      game.message = `${person.name.split(" ")[0]} can only stand on the highlighted square.`;
      game.messageKind = "good";
    }
    redraw();
  });
  app.querySelector("[data-restart]")?.addEventListener("click", () => {
    game.modal = `<div class="modal"><div class="modal-card">
      <h2>Restart this case?</h2>
      <p>This clears every placement, X mark, pencil mark, and ticked clue.</p>
      <div class="nav-actions">
        <button class="btn" data-cancel>Keep working</button>
        <button class="btn wax" data-confirm-restart>Restart</button>
      </div>
    </div></div>`;
    redraw();
  });
  app.querySelector("[data-confirm-restart]")?.addEventListener("click", () => {
    const hintsUsed = game.hintsUsed || 0;
    const fresh = emptyGame(puzzle);
    Object.assign(game, fresh, { hintsUsed, elapsed: game.elapsed });
    redraw();
  });
  app.querySelector("[data-check]")?.addEventListener("click", () => {
    const result = checkGame(puzzle, game);
    game.message = result.message;
    game.messageKind = result.ok ? "good" : "bad";
    redraw();
  });
  app.querySelector("[data-reveal]")?.addEventListener("click", () => {
    game.modal = `<div class="modal"><div class="modal-card">
      <h2>Reveal the house?</h2>
      <p>This fills the true positions and closes the case without an accusation.</p>
      <div class="nav-actions">
        <button class="btn" data-cancel>Keep working</button>
        <button class="btn wax" data-confirm-reveal>Reveal</button>
      </div>
    </div></div>`;
    redraw();
  });
  app.querySelector("[data-accuse]")?.addEventListener("click", () => openAccuse(puzzle, game, redraw));
  app.querySelectorAll(".cell").forEach((cell) => {
    cell.addEventListener("click", () => {
      onCell(puzzle, game, Number(cell.dataset.r), Number(cell.dataset.c));
      redraw();
    });
  });
  app.querySelector("[data-cancel]")?.addEventListener("click", () => {
    game.modal = "";
    redraw();
  });
  app.querySelector("[data-confirm-reveal]")?.addEventListener("click", () => {
    pushUndo(game);
    game.placements = JSON.parse(JSON.stringify(puzzle.solution));
    game.revealed = true;
    game.modal = "";
    game.message = "The house is revealed.";
    game.messageKind = "";
    redraw();
  });
  app.querySelectorAll("[data-accuse-id]").forEach((btn) => {
    btn.addEventListener("click", () => finishAccuse(puzzle, game, btn.dataset.accuseId, redraw));
  });
  app.querySelector("[data-home]")?.addEventListener("click", () => nav("/"));
}

function onCell(puzzle, game, r, c) {
  const key = r + "," + c;
  if (game.mode === "erase") {
    pushUndo(game);
    const who = occupantAt(game, r, c);
    if (who) delete game.placements[who];
    delete game.xmarks[key];
    delete game.pencils[key];
    return;
  }
  if (game.mode === "x") {
    if (occupantAt(game, r, c)) return;
    pushUndo(game);
    if (game.xmarks[key]) delete game.xmarks[key];
    else game.xmarks[key] = true;
    return;
  }
  if (game.mode === "pencil") {
    if (occupantAt(game, r, c) || !game.selected) return;
    pushUndo(game);
    const list = new Set(game.pencils[key] || []);
    if (list.has(game.selected)) list.delete(game.selected);
    else list.add(game.selected);
    game.pencils[key] = [...list];
    return;
  }
  const sitting = occupantAt(game, r, c);
  if (sitting && sitting !== game.selected) {
    game.selected = sitting;
    game.message = "";
    game.messageKind = "";
    return;
  }
  if (!game.selected) return;
  if (!isOccupiable(puzzle, r, c)) {
    game.message = "Nobody can stand there.";
    game.messageKind = "bad";
    return;
  }
  const prev = game.placements[game.selected];
  if (prev && prev.r === r && prev.c === c) {
    pushUndo(game);
    delete game.placements[game.selected];
    return;
  }
  for (const [id, pos] of Object.entries(game.placements)) {
    if (id !== game.selected && (pos.r === r || pos.c === c)) {
      game.message = "That row or column is already occupied.";
      game.messageKind = "bad";
      return;
    }
  }
  pushUndo(game);
  game.placements[game.selected] = { r, c };
  delete game.xmarks[key];
  delete game.pencils[key];
  game.hint = null;
  game.message = "";
  game.messageKind = "";
}

function clueReady(puzzle, clue, subject, placement) {
  if (subject && !placement[subject]) return false;
  if (clue.other && !placement[clue.other]) return false;
  if (["alone", "not_alone", "nobody_with", "room_count_eq", "room_count_at_least", "room_count_at_most", "empty_rows_cols"].includes(clue.type)) {
    return puzzle.people.every((p) => placement[p.id]);
  }
  return true;
}

function checkGame(puzzle, game) {
  const placement = game.placements;
  if (!placementLegal(puzzle, placement, { requireComplete: false })) {
    return { ok: false, message: "Someone is on a blocked square, or a row or column is shared." };
  }
  for (const person of puzzle.people) {
    if (!placement[person.id]) continue;
    for (const clue of person.clues || []) {
      const full = { ...clue, subject: person.id };
      if (!clueReady(puzzle, full, person.id, placement)) continue;
      if (!clueHolds(puzzle, full, placement)) {
        return { ok: false, message: `${person.name}'s alibi does not match the current placement.` };
      }
    }
  }
  if (puzzle.people.every((p) => placement[p.id])) {
    for (const clue of puzzle.generalClues || []) {
      if (!clueHolds(puzzle, clue, placement)) {
        return { ok: false, message: "A house note does not match the current placement." };
      }
    }
    if (!murdererFromPlacement(puzzle, placement)) {
      return { ok: false, message: "The victim is not alone with exactly one other person." };
    }
    return { ok: true, message: "No contradiction. The household matches every alibi." };
  }
  return { ok: true, message: "No contradiction in the squares placed so far." };
}

function openAccuse(puzzle, game, redraw) {
  if (!puzzle.people.every((p) => game.placements[p.id])) return;
  if (!placementLegal(puzzle, game.placements, { requireComplete: true })) {
    game.message = "Finish a consistent house before you accuse anyone.";
    game.messageKind = "bad";
    redraw();
    return;
  }
  game.modal = `<div class="modal"><div class="modal-card">
    <h2>Who was alone with the victim?</h2>
    <p>Name the murderer. The house is already set.</p>
    <div class="accuse-list">
      ${puzzle.people.filter((p) => p.role === "suspect").map((p) => `<button class="btn" data-accuse-id="${p.id}">${p.name}</button>`).join("")}
    </div>
    <button class="btn ghost" data-cancel>Not yet</button>
  </div></div>`;
  redraw();
}

function finishAccuse(puzzle, game, suspectId, redraw) {
  const murderer = murdererFromPlacement(puzzle, game.placements);
  const person = puzzle.people.find((p) => p.id === suspectId);
  const victim = puzzle.people.find((p) => p.role === "victim");
  if (murderer === suspectId) {
    const data = progress();
    data.solved[puzzle.id] = { time: game.elapsed, at: Date.now() };
    saveStore(data);
    game.accused = suspectId;
    game.modal = `<div class="modal"><div class="modal-card reveal">
      <p>The east door is shut. The house goes quiet.</p>
      <div class="who">${person.name}</div>
      <p>was the only person alone with the victim, ${victim.name}.</p>
      <p>Case closed in ${fmtTime(game.elapsed)}.</p>
      <button class="btn primary" data-home>Return to the cases</button>
    </div></div>`;
  } else {
    game.modal = `<div class="modal"><div class="modal-card">
      <h2>That accusation does not hold.</h2>
      <p>${person.name} was not the one person alone with the victim, ${victim.name}. Look again at the rooms.</p>
      <button class="btn" data-cancel>Return to the house</button>
    </div></div>`;
  }
  redraw();
}

function stopTimer() {
  if (tick) clearInterval(tick);
  tick = null;
}

window.addEventListener("hashchange", route);
window.addEventListener("resize", () => {
  if (current) layoutRoomLabels(current.puzzle);
});
route();
