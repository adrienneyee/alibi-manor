import { sceneSvg, HOTSPOTS } from "./art.js";
import { STORY, AFTER_PUZZLE, CHAPTERS } from "./story.js";
import { PUZZLES, PUZZLE_BY_ID, STORY_PUZZLES, BONUS_PUZZLES, TYPE_LABELS } from "./puzzles.js";
import { mountPuzzle } from "./play.js";

const SAVE_KEY = "hearthmere-save-v1";
const app = document.getElementById("app");

const defaultSave = () => ({
  started: false,
  finished: false,
  gems: 0,
  coins: 3,
  found: [],
  solved: {},
  cursor: 0,
  line: 0,
  mode: "title",
  replay: null,
  wrongs: {},
  hints: {},
});

let save = load();
let toastTimer = 0;

function load() {
  try {
    return { ...defaultSave(), ...JSON.parse(localStorage.getItem(SAVE_KEY) || "{}") };
  } catch {
    return defaultSave();
  }
}

function persist() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

function toast(msg) {
  document.querySelector(".toast")?.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), 1800);
}

function campaign() {
  const beats = [];
  let storyIdx = 0;
  const pushStory = () => {
    if (STORY[storyIdx]) beats.push({ kind: "story", story: STORY[storyIdx++] });
  };
  pushStory();
  STORY_PUZZLES.forEach((p) => {
    const next = STORY[storyIdx];
    if (next && next.after === p.num - 1) pushStory();
    beats.push({ kind: "puzzle", id: p.id });
    if (AFTER_PUZZLE[p.id]) beats.push({ kind: "aside", line: AFTER_PUZZLE[p.id], scene: "square" });
  });
  while (storyIdx < STORY.length) pushStory();
  return beats;
}

const BEATS = campaign();

function currentGems(puzzle) {
  const wrongs = save.wrongs[puzzle.id] || 0;
  return Math.max(5, puzzle.gems - wrongs * 2);
}

function render() {
  persist();
  if (save.mode === "title") return renderTitle();
  if (save.mode === "index") return renderIndex();
  if (save.mode === "replay") return renderPuzzle(PUZZLE_BY_ID[save.replay], true);
  const beat = BEATS[save.cursor];
  if (!beat) {
    save.finished = true;
    save.mode = "title";
    return render();
  }
  if (beat.kind === "story") return renderStory(beat.story);
  if (beat.kind === "aside") return renderAside(beat);
  return renderPuzzle(PUZZLE_BY_ID[beat.id], false);
}

function shell(inner, extra = "") {
  app.innerHTML = `
    <div class="shell">
      <div class="topbar">
        <div class="brand">Hearthmere</div>
        <div class="stats">
          <div class="pill">◆ ${save.gems}</div>
          <div class="pill">◉ ${save.coins}</div>
          <button class="icon-btn" data-menu>☰</button>
        </div>
      </div>
      ${inner}
      ${extra}
    </div>`;
  app.querySelector("[data-menu]").onclick = openMenu;
}

function renderTitle() {
  app.innerHTML = `
    <div class="shell title-screen">
      <div class="hero-art">${sceneSvg("title")}</div>
      <div class="title-copy panel">
        <h1>Hearthmere</h1>
        <p>Wren Calder and Tamsin Reed arrive in a town whose evening bell has gone silent. Residents offer puzzles, and the quiet holds a gentle secret.</p>
      </div>
      <div class="stack">
        <button class="btn primary" data-new>${save.started && !save.finished ? "Continue" : "Begin the visit"}</button>
        ${save.started ? `<button class="btn" data-index>Puzzle index</button>` : ""}
        ${save.started ? `<button class="btn ghost" data-reset>Start over</button>` : ""}
      </div>
      <p class="footer-note">Tap scenery for hint coins. Gems fall a little with each wrong answer.</p>
    </div>`;
  app.querySelector("[data-new]").onclick = () => {
    if (!save.started) {
      save = { ...defaultSave(), started: true, mode: "play", cursor: 0, line: 0 };
    } else {
      save.mode = "play";
    }
    render();
  };
  app.querySelector("[data-index]")?.addEventListener("click", () => {
    save.mode = "index";
    render();
  });
  app.querySelector("[data-reset]")?.addEventListener("click", () => {
    save = defaultSave();
    persist();
    render();
  });
}

function sceneBlock(kind) {
  const spots = HOTSPOTS[kind] || [];
  const buttons = spots
    .map((s) => {
      const found = save.found.includes(s.id);
      return `<button class="hotspot ${found ? "found" : ""}" data-coin="${s.id}" style="left:${s.x}%;top:${s.y}%" aria-label="Search scenery"></button>`;
    })
    .join("");
  return `<div class="scene-art">${sceneSvg(kind)}${buttons}</div>`;
}

function bindCoins(root) {
  root.querySelectorAll("[data-coin]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.dataset.coin;
      if (save.found.includes(id)) return;
      save.found.push(id);
      save.coins += 1;
      toast("A hint coin!");
      render();
    };
  });
}

function renderStory(story) {
  const line = story.lines[save.line] || story.lines[story.lines.length - 1];
  shell(`
    ${sceneBlock(story.scene)}
    <div class="panel dialogue">
      <div class="speaker">${line.who}</div>
      <p class="line">${line.text}</p>
    </div>
    <button class="btn primary" data-next>${save.line < story.lines.length - 1 ? "Continue" : "Onward"}</button>
  `);
  bindCoins(app);
  app.querySelector("[data-next]").onclick = () => {
    if (save.line < story.lines.length - 1) save.line += 1;
    else {
      save.line = 0;
      save.cursor += 1;
    }
    render();
  };
}

function renderAside(beat) {
  shell(`
    ${sceneBlock(beat.scene)}
    <div class="panel dialogue">
      <div class="speaker">${beat.line.who}</div>
      <p class="line">${beat.line.text}</p>
    </div>
    <button class="btn primary" data-next>Continue</button>
  `);
  bindCoins(app);
  app.querySelector("[data-next]").onclick = () => {
    save.cursor += 1;
    render();
  };
}

function renderPuzzle(puzzle, replay) {
  const gems = currentGems(puzzle);
  const hints = save.hints[puzzle.id] || 0;
  shell(`
    <div class="panel" data-card>
      <div class="puzzle-head">
        <div>
          <div class="muted">${puzzle.bonus ? "Bonus" : "Puzzle"} ${puzzle.num} · ${TYPE_LABELS[puzzle.type]} · ${CHAPTERS.find((c) => c.id === puzzle.chapter)?.name || "After the bell"}</div>
          <h2>${puzzle.title}</h2>
        </div>
        <div class="gems-now">${gems} gems</div>
      </div>
      <p class="prompt">${puzzle.prompt}</p>
      <div class="board" data-board></div>
      ${hints ? `<div class="hint-box">${puzzle.hints.slice(0, hints).join("<br><br>")}</div>` : ""}
      <div class="actions">
        <button class="btn" data-hint ${hints >= 3 ? "disabled" : ""}>Hint ${hints}/3</button>
        <button class="btn" data-back>${replay ? "Index" : "Menu"}</button>
      </div>
    </div>
  `);
  const card = app.querySelector("[data-card]");
  const board = app.querySelector("[data-board]");
  const api = {
    win: () => finishPuzzle(puzzle, replay, card),
    wrong: (msg) => {
      save.wrongs[puzzle.id] = (save.wrongs[puzzle.id] || 0) + 1;
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
      toast(msg || "Not quite. Try again.");
      persist();
      const gemEl = app.querySelector(".gems-now");
      if (gemEl) gemEl.textContent = `${currentGems(puzzle)} gems`;
    },
    softWrong: () => {
      save.wrongs[puzzle.id] = (save.wrongs[puzzle.id] || 0) + 1;
      persist();
    },
    toast,
  };
  mountPuzzle(board, puzzle, api);
  app.querySelector("[data-hint]").onclick = () => {
    if ((save.hints[puzzle.id] || 0) >= 3) return;
    if (save.coins < 1) return toast("No hint coins. Tap the scenery in story scenes.");
    save.coins -= 1;
    save.hints[puzzle.id] = (save.hints[puzzle.id] || 0) + 1;
    render();
  };
  app.querySelector("[data-back]").onclick = () => {
    save.mode = replay ? "index" : "title";
    render();
  };
}

function finishPuzzle(puzzle, replay, card) {
  const already = !!save.solved[puzzle.id];
  const gained = already ? 0 : currentGems(puzzle);
  if (!already) {
    save.solved[puzzle.id] = { gems: gained };
    save.gems += gained;
  }
  card.classList.add("pop", "sparkle");
  toast(already ? "Solved again." : `Solved! +${gained} gems`);
  persist();
  setTimeout(() => {
    if (replay) {
      save.mode = "index";
      save.replay = null;
    } else {
      save.cursor += 1;
      if (save.cursor >= BEATS.length) save.finished = true;
    }
    render();
  }, 700);
}

function renderIndex() {
  const bonusOpen = STORY_PUZZLES.every((p) => save.solved[p.id]) || Object.keys(save.solved).length >= 8;
  const items = PUZZLES.map((p) => {
    const locked = p.bonus && !bonusOpen && !save.solved[p.id];
    const done = !!save.solved[p.id];
    return `<button class="index-item ${locked ? "locked" : ""}" data-id="${p.id}" ${locked ? "disabled" : ""}>
      <span>${p.num}. ${p.title}<br><span class="muted">${TYPE_LABELS[p.type]}</span></span>
      <span>${done ? "◆ " + save.solved[p.id].gems : locked ? "Locked" : "Open"}</span>
    </button>`;
  }).join("");
  shell(`
    <div class="panel">
      <h2 style="font-family:var(--font-display);margin:0 0 8px">Puzzle index</h2>
      <p class="muted">Replay any puzzle you have reached. Bonus puzzles open after 8 solves, or when the visit is done.</p>
    </div>
    <div class="index-list">${items}</div>
    <button class="btn" data-back>Back</button>
  `);
  app.querySelector("[data-back]").onclick = () => {
    save.mode = save.started ? "play" : "title";
    render();
  };
  app.querySelectorAll("[data-id]").forEach((btn) => {
    btn.onclick = () => {
      const p = PUZZLE_BY_ID[btn.dataset.id];
      const reached = p.bonus || STORY_PUZZLES.findIndex((x) => x.id === p.id) <= storyProgress();
      if (!save.solved[p.id] && !reached) return toast("This puzzle is still ahead in the story.");
      save.replay = p.id;
      save.mode = "replay";
      render();
    };
  });
}

function storyProgress() {
  let seen = -1;
  for (let i = 0; i < save.cursor; i++) {
    if (BEATS[i]?.kind === "puzzle") seen++;
  }
  const beat = BEATS[save.cursor];
  if (beat?.kind === "puzzle") seen++;
  return Math.max(seen, 0);
}

function openMenu() {
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `
    <div class="sheet stack">
      <strong>Hearthmere</strong>
      <button class="btn" data-resume>Resume</button>
      <button class="btn" data-index>Puzzle index</button>
      <button class="btn" data-title>Title</button>
    </div>`;
  document.body.appendChild(overlay);
  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.remove();
  };
  overlay.querySelector("[data-resume]").onclick = () => overlay.remove();
  overlay.querySelector("[data-index]").onclick = () => {
    overlay.remove();
    save.mode = "index";
    render();
  };
  overlay.querySelector("[data-title]").onclick = () => {
    overlay.remove();
    save.mode = "title";
    render();
  };
}

render();
