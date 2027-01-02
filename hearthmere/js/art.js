const sky = (id, top, bot) => `
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/>
      <stop offset="1" stop-color="${bot}"/>
    </linearGradient>
  </defs>`;

function wren(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="38" rx="16" ry="5" fill="#000" opacity=".12"/>
    <path d="M-12 10 Q0 4 12 10 L14 36 Q0 42 -14 36 Z" fill="#3f6d78"/>
    <circle cx="0" cy="-2" r="11" fill="#f0c9a0"/>
    <path d="M-12 -4 Q0 -18 12 -4 Q8 -8 0 -9 Q-8 -8 -12 -4" fill="#4a3424"/>
    <circle cx="-4" cy="-2" r="1.3" fill="#3b2a1e"/>
    <circle cx="4" cy="-2" r="1.3" fill="#3b2a1e"/>
    <path d="M-3 4 Q0 7 3 4" stroke="#3b2a1e" fill="none" stroke-width="1.2"/>
    <rect x="-16" y="14" width="8" height="12" rx="2" fill="#c9844a"/>
  </g>`;
}

function tamsin(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="38" rx="15" ry="5" fill="#000" opacity=".12"/>
    <path d="M-11 10 Q0 5 11 10 L13 36 Q0 41 -13 36 Z" fill="#8b4d6b"/>
    <circle cx="0" cy="-2" r="10.5" fill="#e8b892"/>
    <path d="M-12 -2 Q-10 -18 0 -16 Q12 -18 12 -1 Q6 -10 0 -8 Q-7 -10 -12 -2" fill="#2c2118"/>
    <circle cx="-3.5" cy="-2" r="1.2" fill="#3b2a1e"/>
    <circle cx="3.5" cy="-2" r="1.2" fill="#3b2a1e"/>
    <path d="M-3 4 Q0 6.5 3 4" stroke="#3b2a1e" fill="none" stroke-width="1.2"/>
    <rect x="8" y="16" width="9" height="11" rx="1.5" fill="#f4e2c4" stroke="#8a6232"/>
  </g>`;
}

function npc(x, y, coat, hair, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="38" rx="15" ry="5" fill="#000" opacity=".12"/>
    <path d="M-11 10 Q0 5 11 10 L13 36 Q0 41 -13 36 Z" fill="${coat}"/>
    <circle cx="0" cy="-2" r="10.5" fill="#efc4a0"/>
    <path d="M-11 -3 Q0 -16 11 -3" fill="${hair}"/>
    <circle cx="-3.5" cy="-2" r="1.2" fill="#3b2a1e"/>
    <circle cx="3.5" cy="-2" r="1.2" fill="#3b2a1e"/>
    <path d="M-3 4 Q0 6.5 3 4" stroke="#3b2a1e" fill="none" stroke-width="1.2"/>
  </g>`;
}

function house(x, y, w, h, wall, roof) {
  return `<g transform="translate(${x} ${y})">
    <rect x="0" y="${h * 0.38}" width="${w}" height="${h * 0.62}" rx="3" fill="${wall}"/>
    <path d="M-6 ${h * 0.42} L${w / 2} 0 L${w + 6} ${h * 0.42} Z" fill="${roof}"/>
    <rect x="${w * 0.38}" y="${h * 0.62}" width="${w * 0.24}" height="${h * 0.38}" fill="#6a4328"/>
    <rect x="${w * 0.14}" y="${h * 0.52}" width="${w * 0.18}" height="${w * 0.16}" fill="#f0c56a"/>
    <rect x="${w * 0.68}" y="${h * 0.52}" width="${w * 0.18}" height="${w * 0.16}" fill="#f0c56a"/>
  </g>`;
}

export function sceneSvg(kind) {
  const scenes = {
    title: titleScene(),
    road: roadScene(),
    inn: innScene(),
    bakery: bakeryScene(),
    market: marketScene(),
    clocks: clockScene(),
    garden: gardenScene(),
    mill: millScene(),
    tower: towerScene(),
    library: libraryScene(),
    square: squareScene(),
    ending: endingScene(),
  };
  return scenes[kind] || squareScene();
}

function frame(inner, top = "#9fd0e0", bot = "#f3ddb0") {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg" role="img">
    ${sky("g" + Math.random().toString(16).slice(2), top, bot)}
    <rect width="390" height="210" fill="url(#g)"/>
    ${inner}
  </svg>`.replace('fill="url(#g)"', `fill="${bot}"`).replace(
    /<rect width="390" height="210" fill="[^"]+"\/>/,
    `<rect width="390" height="210" fill="${top}"/><rect y="118" width="390" height="92" fill="${bot}"/>`
  );
}

function titleScene() {
  return `<svg viewBox="0 0 390 240" xmlns="http://www.w3.org/2000/svg" role="img">
    <rect width="390" height="240" fill="#8ec4d4"/>
    <circle cx="318" cy="42" r="22" fill="#f0c56a"/>
    <path d="M0 150 Q80 120 160 148 T320 140 T390 150 V240 H0 Z" fill="#7aa56a"/>
    <path d="M0 176 Q90 156 180 178 T390 170 V240 H0 Z" fill="#5e8a52"/>
    ${house(28, 78, 70, 78, "#f0d2a4", "#b85a3a")}
    ${house(112, 62, 86, 94, "#f4e0bc", "#8b4d6b")}
    ${house(214, 84, 64, 72, "#efd0a8", "#c4653a")}
    <rect x="300" y="48" width="28" height="108" fill="#d9c09a"/>
    <path d="M292 48 L314 18 L336 48 Z" fill="#6a4328"/>
    <circle cx="314" cy="70" r="10" fill="#f0c56a" stroke="#6a4328"/>
    ${wren(150, 168, 1.15)}
    ${tamsin(198, 170, 1.1)}
  </svg>`;
}

function roadScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#9fd0e0"/>
    <circle cx="48" cy="40" r="18" fill="#f0c56a"/>
    <path d="M0 128 Q120 100 240 130 T390 120 V210 H0 Z" fill="#86b06e"/>
    <path d="M150 210 Q190 140 250 128 Q300 150 280 210 Z" fill="#d8b27a"/>
    ${house(250, 70, 78, 80, "#f0d2a4", "#b85a3a")}
    <rect x="40" y="96" width="10" height="46" fill="#6a4328"/>
    <circle cx="45" cy="90" r="16" fill="#4f7d62"/>
    ${wren(168, 150)}
    ${tamsin(210, 152)}
  </svg>`;
}

function innScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#c9a078"/>
    <rect y="150" width="390" height="60" fill="#8a5a38"/>
    ${house(20, 28, 160, 130, "#f3ddb4", "#8b4d6b")}
    <rect x="210" y="70" width="150" height="80" rx="8" fill="#efe0c4"/>
    <circle cx="248" cy="108" r="16" fill="#f4e2c4" stroke="#8a6232"/>
    <circle cx="292" cy="108" r="16" fill="#f4e2c4" stroke="#8a6232"/>
    <circle cx="336" cy="108" r="16" fill="#f4e2c4" stroke="#8a6232"/>
    ${npc(300, 150, "#c4653a", "#6a4328")}
    ${wren(70, 150)}
    ${tamsin(112, 152)}
  </svg>`;
}

function bakeryScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#f0c9a0"/>
    <rect y="148" width="390" height="62" fill="#c9844a"/>
    ${house(18, 24, 150, 132, "#f7e2bc", "#c4653a")}
    <rect x="200" y="86" width="160" height="62" rx="8" fill="#fff4dc" stroke="#c9a57a"/>
    <ellipse cx="236" cy="116" rx="18" ry="10" fill="#e0a14a"/>
    <ellipse cx="276" cy="116" rx="18" ry="10" fill="#d0893a"/>
    <ellipse cx="316" cy="116" rx="18" ry="10" fill="#e0a14a"/>
    ${npc(318, 150, "#e8d3a8", "#d9c09a")}
    ${wren(78, 150)}
    ${tamsin(120, 152)}
  </svg>`;
}

function marketScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#9fd0e0"/>
    <rect y="140" width="390" height="70" fill="#d8b27a"/>
    <path d="M20 70 H150 L140 110 H30 Z" fill="#c4653a"/>
    <path d="M170 64 H310 L300 108 H180 Z" fill="#4f7d62"/>
    <rect x="36" y="110" width="100" height="40" fill="#f4e2c4"/>
    <rect x="186" y="108" width="110" height="42" fill="#f4e2c4"/>
    ${npc(86, 150, "#3f6d78", "#4a3424")}
    ${npc(240, 150, "#8b4d6b", "#2c2118")}
    ${wren(320, 150)}
    ${tamsin(356, 152, 0.95)}
  </svg>`;
}

function clockScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#d7c4a4"/>
    <rect y="150" width="390" height="60" fill="#8a6232"/>
    <circle cx="300" cy="78" r="46" fill="#f4e2c4" stroke="#6a4328" stroke-width="6"/>
    <line x1="300" y1="78" x2="300" y2="50" stroke="#3b2a1e" stroke-width="3"/>
    <line x1="300" y1="78" x2="322" y2="78" stroke="#3b2a1e" stroke-width="3"/>
    ${house(16, 40, 140, 120, "#f0d2a4", "#3f6d78")}
    ${npc(200, 150, "#6a4328", "#c9a57a")}
    ${wren(70, 150)}
    ${tamsin(112, 152)}
  </svg>`;
}

function gardenScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#9fd0e0"/>
    <rect y="130" width="390" height="80" fill="#6f9a58"/>
    <circle cx="60" cy="150" r="14" fill="#c4653a"/>
    <circle cx="96" cy="158" r="12" fill="#e0a14a"/>
    <circle cx="300" cy="152" r="16" fill="#8b4d6b"/>
    <rect x="200" y="70" width="18" height="70" fill="#6a4328"/>
    <circle cx="209" cy="62" r="28" fill="#4f7d62"/>
    ${npc(250, 150, "#4f7d62", "#6a4328")}
    ${wren(130, 150)}
    ${tamsin(172, 152)}
  </svg>`;
}

function millScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#8ec4d4"/>
    <path d="M0 150 Q100 130 200 154 T390 146 V210 H0 Z" fill="#7aa56a"/>
    <rect x="250" y="70" width="70" height="90" fill="#d9c09a"/>
    <path d="M244 70 L285 28 L326 70 Z" fill="#8b4d6b"/>
    <g transform="translate(285 78)">
      <rect x="-4" y="-36" width="8" height="72" fill="#f4e2c4"/>
      <rect x="-36" y="-4" width="72" height="8" fill="#f4e2c4"/>
    </g>
    ${npc(210, 150, "#c9844a", "#4a3424")}
    ${wren(80, 150)}
    ${tamsin(122, 152)}
  </svg>`;
}

function towerScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#7eafc4"/>
    <rect y="156" width="390" height="54" fill="#6f9a58"/>
    <rect x="150" y="28" width="90" height="140" fill="#d9c09a"/>
    <path d="M140 28 L195 0 L250 28 Z" fill="#6a4328"/>
    <circle cx="195" cy="70" r="16" fill="#f0c56a" stroke="#6a4328"/>
    <path d="M186 108 Q195 96 204 108 V128 H186 Z" fill="#8a6232"/>
    ${npc(270, 150, "#3f6d78", "#2c2118")}
    ${wren(80, 150)}
    ${tamsin(122, 152)}
  </svg>`;
}

function libraryScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#c9a078"/>
    <rect y="150" width="390" height="60" fill="#6a4328"/>
    <rect x="24" y="36" width="70" height="114" fill="#8b4d6b"/>
    <rect x="104" y="36" width="70" height="114" fill="#3f6d78"/>
    <rect x="184" y="36" width="70" height="114" fill="#c4653a"/>
    <rect x="36" y="50" width="46" height="8" fill="#f4e2c4"/>
    <rect x="116" y="70" width="46" height="8" fill="#f4e2c4"/>
    <rect x="196" y="58" width="46" height="8" fill="#f4e2c4"/>
    ${npc(310, 150, "#4a3424", "#c9a57a")}
    ${wren(250, 150)}
    ${tamsin(286, 152, 0.95)}
  </svg>`;
}

function squareScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#9fd0e0"/>
    <rect y="142" width="390" height="68" fill="#d8b27a"/>
    ${house(16, 70, 70, 78, "#f0d2a4", "#b85a3a")}
    ${house(300, 66, 74, 82, "#f4e0bc", "#8b4d6b")}
    <rect x="176" y="40" width="36" height="110" fill="#d9c09a"/>
    <path d="M168 40 L194 12 L220 40 Z" fill="#6a4328"/>
    ${npc(194, 150, "#c4653a", "#6a4328")}
    ${wren(120, 150)}
    ${tamsin(156, 152)}
  </svg>`;
}

function endingScene() {
  return `<svg viewBox="0 0 390 210" xmlns="http://www.w3.org/2000/svg">
    <rect width="390" height="210" fill="#f0b27a"/>
    <circle cx="320" cy="46" r="20" fill="#f7e2a0"/>
    <rect y="150" width="390" height="60" fill="#6f9a58"/>
    <rect x="168" y="36" width="54" height="120" fill="#d9c09a"/>
    <path d="M160 36 L195 8 L230 36 Z" fill="#6a4328"/>
    <circle cx="195" cy="70" r="14" fill="#f0c56a"/>
    <path d="M188 100 Q195 88 202 100 V118 H188 Z" fill="#c4653a"/>
    ${wren(120, 150)}
    ${tamsin(160, 152)}
    ${npc(240, 150, "#3f6d78", "#2c2118")}
    ${npc(280, 150, "#c4653a", "#6a4328")}
  </svg>`;
}

export const HOTSPOTS = {
  road: [{ id: "c-road-1", x: 12, y: 42 }, { id: "c-road-2", x: 78, y: 58 }],
  inn: [{ id: "c-inn-1", x: 62, y: 50 }, { id: "c-inn-2", x: 86, y: 36 }],
  bakery: [{ id: "c-bak-1", x: 70, y: 54 }, { id: "c-bak-2", x: 18, y: 38 }],
  market: [{ id: "c-mkt-1", x: 22, y: 40 }, { id: "c-mkt-2", x: 64, y: 38 }],
  clocks: [{ id: "c-clk-1", x: 77, y: 36 }, { id: "c-clk-2", x: 18, y: 48 }],
  garden: [{ id: "c-gdn-1", x: 16, y: 70 }, { id: "c-gdn-2", x: 76, y: 68 }],
  mill: [{ id: "c-mil-1", x: 73, y: 28 }, { id: "c-mil-2", x: 40, y: 62 }],
  tower: [{ id: "c-tow-1", x: 50, y: 32 }, { id: "c-tow-2", x: 22, y: 58 }],
  library: [{ id: "c-lib-1", x: 18, y: 30 }, { id: "c-lib-2", x: 48, y: 34 }],
  square: [{ id: "c-sq-1", x: 50, y: 28 }, { id: "c-sq-2", x: 84, y: 52 }],
  ending: [{ id: "c-end-1", x: 50, y: 34 }],
};
