export const TYPE_LABELS = {
  riddle: "Riddle",
  logic: "Logic grid",
  match: "Matchsticks",
  slide: "Sliding tiles",
  blocks: "Sliding blocks",
  river: "River crossing",
  weigh: "Weighing",
  pattern: "Pattern",
  anagram: "Anagram",
  wordle: "Word guess",
  letters: "Letter tiles",
  rotate: "Rotation",
  spatial: "Spatial",
  tangram: "Shape fitting",
  math: "Maths",
};

const romanVI = {
  sticks: [
    { id: "v1a", x1: 28, y1: 24, x2: 44, y2: 78 },
    { id: "v1b", x1: 60, y1: 24, x2: 44, y2: 78 },
    { id: "i1", x1: 78, y1: 24, x2: 78, y2: 78 },
    { id: "e1", x1: 104, y1: 42, x2: 136, y2: 42 },
    { id: "e2", x1: 104, y1: 60, x2: 136, y2: 60 },
    { id: "i2", x1: 162, y1: 24, x2: 162, y2: 78 },
    { id: "v2a", x1: 180, y1: 24, x2: 196, y2: 78 },
    { id: "v2b", x1: 212, y1: 24, x2: 196, y2: 78 },
  ],
  slots: [
    { id: "i0", x1: 12, y1: 24, x2: 12, y2: 78 },
  ],
  moves: 1,
  solution: ["v1a", "v1b", "i0", "e1", "e2", "i2", "v2a", "v2b"],
};

const romanIX = {
  sticks: [
    { id: "i1", x1: 24, y1: 24, x2: 24, y2: 78 },
    { id: "x1", x1: 42, y1: 24, x2: 74, y2: 78 },
    { id: "x2", x1: 74, y1: 24, x2: 42, y2: 78 },
    { id: "e1", x1: 112, y1: 42, x2: 144, y2: 42 },
    { id: "e2", x1: 112, y1: 60, x2: 144, y2: 60 },
    { id: "x3", x1: 170, y1: 24, x2: 202, y2: 78 },
    { id: "x4", x1: 202, y1: 24, x2: 170, y2: 78 },
    { id: "i2", x1: 220, y1: 24, x2: 220, y2: 78 },
  ],
  slots: [{ id: "iR", x1: 90, y1: 24, x2: 90, y2: 78 }],
  moves: 1,
  solution: ["x1", "x2", "iR", "e1", "e2", "x3", "x4", "i2"],
};

const romanXVI = {
  sticks: [
    { id: "x1", x1: 18, y1: 24, x2: 46, y2: 78 },
    { id: "x2", x1: 46, y1: 24, x2: 18, y2: 78 },
    { id: "v1a", x1: 60, y1: 24, x2: 74, y2: 78 },
    { id: "v1b", x1: 88, y1: 24, x2: 74, y2: 78 },
    { id: "i1", x1: 104, y1: 24, x2: 104, y2: 78 },
    { id: "e1", x1: 124, y1: 42, x2: 152, y2: 42 },
    { id: "e2", x1: 124, y1: 60, x2: 152, y2: 60 },
    { id: "x3", x1: 170, y1: 24, x2: 198, y2: 78 },
    { id: "x4", x1: 198, y1: 24, x2: 170, y2: 78 },
    { id: "i2", x1: 214, y1: 24, x2: 214, y2: 78 },
    { id: "v2a", x1: 230, y1: 24, x2: 244, y2: 78 },
    { id: "v2b", x1: 258, y1: 24, x2: 244, y2: 78 },
  ],
  slots: [{ id: "i3", x1: 262, y1: 24, x2: 262, y2: 78 }],
  moves: 1,
  solution: ["x1", "x2", "v1a", "v1b", "i1", "e1", "e2", "x3", "x4", "v2a", "v2b", "i3"],
};

function grid2x2() {
  const sticks = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      sticks.push({
        id: `h${r}${c}`,
        x1: 40 + c * 70,
        y1: 30 + r * 70,
        x2: 110 + c * 70,
        y2: 30 + r * 70,
      });
    }
  }
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      sticks.push({
        id: `v${r}${c}`,
        x1: 40 + c * 70,
        y1: 30 + r * 70,
        x2: 40 + c * 70,
        y2: 100 + r * 70,
      });
    }
  }
  return sticks;
}

const fishRight = {
  sticks: [
    { id: "t1", x1: 24, y1: 78, x2: 68, y2: 42 },
    { id: "t2", x1: 24, y1: 78, x2: 68, y2: 114 },
    { id: "b1", x1: 68, y1: 42, x2: 156, y2: 42 },
    { id: "b2", x1: 68, y1: 114, x2: 156, y2: 114 },
    { id: "m1", x1: 68, y1: 42, x2: 68, y2: 114 },
    { id: "h1", x1: 156, y1: 42, x2: 208, y2: 78 },
    { id: "h2", x1: 156, y1: 114, x2: 208, y2: 78 },
  ],
  slots: [
    { id: "nh1", x1: 16, y1: 78, x2: 68, y2: 42 },
    { id: "nh2", x1: 16, y1: 78, x2: 68, y2: 114 },
    { id: "nm", x1: 156, y1: 42, x2: 156, y2: 114 },
    { id: "nt1", x1: 216, y1: 78, x2: 156, y2: 42 },
    { id: "nt2", x1: 216, y1: 78, x2: 156, y2: 114 },
  ],
  moves: 3,
  solution: ["b1", "b2", "h1", "h2", "nh1", "nh2", "nm"],
};

export const PUZZLES = [
  {
    id: "p01", num: 1, chapter: 1, title: "Three Teacups", type: "math", gems: 10,
    prompt: "Bramble sets three cups. The first holds 2 more sips than the second. The third holds twice the second. Together they hold 14 sips. How many sips are in the second cup?",
    hints: [
      "Call the second cup S. Then the first is S+2 and the third is 2S.",
      "S + (S+2) + 2S = 14, so 4S + 2 = 14.",
      "4S = 12, so the second cup holds 3 sips.",
    ],
    answer: "3",
  },
  {
    id: "p02", num: 2, chapter: 1, title: "Facing the Dawn", type: "riddle", gems: 10,
    prompt: "A traveler faces the sunrise. She turns left, then left again, then right. Which direction is she facing now?",
    choices: ["North", "South", "East", "West"],
    hints: [
      "Sunrise is in the east.",
      "Left from east is north. Left again is west.",
      "A right turn from west faces north.",
    ],
    answer: "North",
  },
  {
    id: "p03", num: 3, chapter: 1, title: "Baker's Sign", type: "anagram", gems: 10,
    prompt: "The wind jumbled Nessa's sign. Unscramble DRAEB.",
    tiles: ["D", "R", "A", "E", "B"],
    hints: [
      "It is something warm that just left the oven.",
      "The letters are B, R, E, A, D.",
      "The word is BREAD.",
    ],
    answer: "BREAD",
  },
  {
    id: "p04", num: 4, chapter: 1, title: "A True Sign", type: "match", gems: 15,
    prompt: "These matchsticks read VI = IV. Move exactly 1 matchstick so the equation is true.",
    match: romanVI,
    hints: [
      "You only need to move the single upright stick.",
      "Move the I that sits just after the first V.",
      "Place that I in front of the first V, making IV = IV.",
    ],
  },
  {
    id: "p05", num: 5, chapter: 1, title: "Lantern Rhythm", type: "pattern", gems: 10,
    prompt: "The inn lanterns blink: red, gold, red, gold, gold, red, gold, gold, gold, ?",
    sequence: ["Red", "Gold", "Red", "Gold", "Gold", "Red", "Gold", "Gold", "Gold", "?"],
    choices: ["Red", "Gold", "Blue", "White"],
    hints: [
      "Count the gold lanterns between the red ones.",
      "There is 1 gold, then 2 golds, then 3 golds.",
      "After three golds, the next lantern is red.",
    ],
    answer: "Red",
  },
  {
    id: "p06", num: 6, chapter: 1, title: "Pantry Tiles", type: "slide", gems: 15,
    prompt: "Slide the numbered pantry tiles until they read 1 to 8, left to right, with the empty space last.",
    slide: { size: 3, tiles: [1, 2, 3, 4, 5, 6, 0, 7, 8] },
    hints: [
      "Only a tile beside the empty space can move.",
      "Slide 7 into the empty space, then 8 left.",
      "The order 1 2 3 / 4 5 6 / 7 8 blank is the finish.",
    ],
  },
  {
    id: "p07", num: 7, chapter: 1, title: "The Mill Stream", type: "river", gems: 20,
    prompt: "Wren must ferry a cat, a mouse, and a cheese across the stream. The boat holds Wren and one passenger. The cat cannot stay alone with the mouse, and the mouse cannot stay alone with the cheese.",
    river: {
      items: [
        { id: "wren", name: "Wren", keeper: true },
        { id: "cat", name: "Cat" },
        { id: "mouse", name: "Mouse" },
        { id: "cheese", name: "Cheese" },
      ],
      illegal: [["cat", "mouse"], ["mouse", "cheese"]],
      capacity: 1,
    },
    hints: [
      "Take the mouse first. It is the only safe first passenger.",
      "After the mouse is across, return alone, then take the cat or cheese, and bring the mouse back.",
      "One solution: mouse over, back, cat over, mouse back, cheese over, back, mouse over.",
    ],
  },
  {
    id: "p08", num: 8, chapter: 1, title: "Five Warm Letters", type: "wordle", gems: 15,
    prompt: "Guess the five-letter word. Green is right letter, right place. Gold is right letter, wrong place. You have 6 tries.",
    word: "CIDER",
    hints: [
      "The drink is pressed from orchard fruit.",
      "It begins with C and ends with R.",
      "The word is CIDER.",
    ],
  },
  {
    id: "p09", num: 9, chapter: 2, title: "Scarves and Cups", type: "logic", gems: 20,
    prompt: "Ada, Ben, and Cora each drink one thing and wear one scarf. Fill the drink grid. Clues: Ada does not drink tea. The red scarf drinks cider. Ben wears blue. Cora does not drink cocoa. The tea drinker wears green.",
    logic: {
      rows: ["Ada", "Ben", "Cora"],
      cols: ["Tea", "Cider", "Cocoa"],
      solution: { Ada: "Cider", Ben: "Cocoa", Cora: "Tea" },
    },
    hints: [
      "Ben's blue scarf means Ben is not the green tea drinker.",
      "Ada does not drink tea, so Cora drinks tea and wears green.",
      "Ada wears red, so Ada drinks cider and Ben drinks cocoa.",
    ],
  },
  {
    id: "p10", num: 10, chapter: 2, title: "The Heavy Coin", type: "weigh", gems: 20,
    prompt: "Nine festival coins look alike, but one is heavier. Use the balance at most twice, then tap the heavy coin.",
    weigh: { count: 9, odd: "heavy", maxWeighs: 2, oddIndex: 6 },
    hints: [
      "Split the coins into three groups of three.",
      "Weigh group A against group B. The heavier side, or the leftover group if they balance, holds the heavy coin.",
      "Weigh two coins from the suspect group. The heavier one, or the one left out, is the answer. Here coin 7 is heavy.",
    ],
  },
  {
    id: "p11", num: 11, chapter: 2, title: "Nine Made Right", type: "match", gems: 20,
    prompt: "These matchsticks read IX = XI. Move exactly 1 matchstick so the equation is true.",
    match: romanIX,
    hints: [
      "Only one upright stick needs to travel.",
      "The I on the left of IX can move to the right of that X.",
      "That makes XI = XI.",
    ],
  },
  {
    id: "p12", num: 12, chapter: 2, title: "Compass Tiles", type: "rotate", gems: 20,
    prompt: "Tap a tile to rotate it. Make every arrow point north.",
    rotate: { size: 2, start: [1, 2, 3, 0], goal: [0, 0, 0, 0] },
    hints: [
      "Each tap turns a tile 90 degrees clockwise.",
      "A tile showing 1 needs 3 taps, 2 needs 2 taps, and 3 needs 1 tap.",
      "When every arrow points up, the compass is mended.",
    ],
  },
  {
    id: "p13", num: 13, chapter: 2, title: "Fit the Boat", type: "tangram", gems: 25,
    prompt: "Drag the pieces onto the boat. Tap a selected piece to rotate it. Fill the outline.",
    tangram: {
      board: { w: 240, h: 230 },
      outline: "M50 204 L50 140 L95 140 L95 90 L145 90 L145 140 L190 140 L190 204 Z",
      pieces: [
        { id: "a", w: 70, h: 40, x: 8, y: 8, rot: 0, tx: 50, ty: 140, trot: 0, color: "#c4653a" },
        { id: "b", w: 70, h: 40, x: 86, y: 8, rot: 0, tx: 120, ty: 140, trot: 0, color: "#4f7d62" },
        { id: "c", w: 50, h: 50, x: 164, y: 8, rot: 0, tx: 95, ty: 90, trot: 0, color: "#e0a14a" },
        { id: "d", w: 140, h: 24, x: 8, y: 56, rot: 0, tx: 50, ty: 180, trot: 0, color: "#3f6d78" },
      ],
    },
    hints: [
      "The long thin piece is the hull along the bottom.",
      "The square sits in the cabin, above the two deck blocks.",
      "The long piece is the hull, the two blocks are the deck, and the square is the cabin.",
    ],
  },
  {
    id: "p14", num: 14, chapter: 2, title: "Miller's Tiles", type: "letters", gems: 20,
    prompt: "Hobb's crate is labeled REFLOW. Rearrange the tiles to name what the mill sits beside.",
    tiles: ["R", "E", "F", "L", "O", "W"],
    hints: [
      "It is a plant, not a tool.",
      "The word begins with F and ends with R.",
      "The word is FLOWER.",
    ],
    answer: "FLOWER",
  },
  {
    id: "p15", num: 15, chapter: 2, title: "Growing Steps", type: "pattern", gems: 20,
    prompt: "The market steps are numbered 2, 3, 5, 8, 12, 17, ?",
    sequence: ["2", "3", "5", "8", "12", "17", "?"],
    choices: ["21", "22", "23", "24"],
    hints: [
      "Look at the gaps between neighbors.",
      "The gaps are +1, +2, +3, +4, +5.",
      "The next gap is +6, so 17 + 6 = 23.",
    ],
    answer: "23",
  },
  {
    id: "p16", num: 16, chapter: 2, title: "Jam Jars", type: "slide", gems: 25,
    prompt: "Slide the jars into order 1 to 8 with the empty space last.",
    slide: { size: 3, tiles: [1, 2, 3, 4, 0, 6, 7, 5, 8] },
    hints: [
      "The empty space is in the center.",
      "Move 5 up, then 8 left, then 5 down if needed, and settle 7 and 8.",
      "Finish with 7 and 8 on the bottom row and the blank in the corner.",
    ],
  },
  {
    id: "p17", num: 17, chapter: 3, title: "A Quiet Filling", type: "riddle", gems: 20,
    prompt: "I can fill a room and still take up no space. What am I?",
    choices: ["Light", "Water", "Dust", "Music"],
    hints: [
      "Open the shutters at noon.",
      "It is not a liquid and not a sound, though both can fill a room in their way.",
      "The answer is light.",
    ],
    answer: "Light",
  },
  {
    id: "p18", num: 18, chapter: 3, title: "Four Stalls", type: "logic", gems: 30,
    prompt: "Nell, Omar, Pia, and Quinn keep stalls 1 to 4, selling bread, clocks, flowers, or books. Nell is not at either end. The clock seller is immediately left of Omar. Pia sells flowers. Quinn is at stall 4. The bread seller is next to the book seller. Omar does not sell bread. Match each person to a good.",
    logic: {
      rows: ["Nell", "Omar", "Pia", "Quinn"],
      cols: ["Bread", "Clocks", "Flowers", "Books"],
      solution: { Nell: "Clocks", Omar: "Books", Pia: "Flowers", Quinn: "Bread" },
    },
    hints: [
      "Quinn is at stall 4, and Pia sells flowers. The only consistent stall order is Pia, Nell, Omar, Quinn.",
      "The clock seller is immediately left of Omar, so Nell sells clocks.",
      "Omar does not sell bread, so Omar sells books and Quinn sells bread.",
    ],
  },
  {
    id: "p19", num: 19, chapter: 3, title: "Eight Garden Weights", type: "weigh", gems: 25,
    prompt: "Eight seed weights, one heavier. Use the balance at most twice, then tap the heavy weight.",
    weigh: { count: 8, odd: "heavy", maxWeighs: 2, oddIndex: 2 },
    hints: [
      "Weigh three against three.",
      "If they balance, the heavy one is among the two left out. If not, the heavy one is among the three on the heavier side.",
      "A second weighing of two suspects finds the heavy weight. Here weight 3 is heavy.",
    ],
  },
  {
    id: "p20", num: 20, chapter: 3, title: "The Turning Fish", type: "match", gems: 25,
    prompt: "This matchstick fish faces right. Move exactly 3 matchsticks so it faces left.",
    match: fishRight,
    hints: [
      "The body stays. The head and tail must trade places.",
      "Move the two tail sticks and the upright stick at the back of the head.",
      "Place a new head on the left and a new upright at the right of the body. The old head becomes the tail.",
    ],
  },
  {
    id: "p21", num: 21, chapter: 3, title: "Family Ferry", type: "river", gems: 30,
    prompt: "Two adults and two children must cross. The boat holds two children, or one adult, or one child. Everyone can row. Get all four to the far bank.",
    river: {
      items: [
        { id: "a1", name: "Ada" },
        { id: "a2", name: "Ben" },
        { id: "c1", name: "Pip" },
        { id: "c2", name: "Kit" },
      ],
      family: true,
      adults: ["a1", "a2"],
      children: ["c1", "c2"],
    },
    hints: [
      "Both children can cross together, then one child brings the boat back.",
      "An adult then crosses alone, and the other child returns the boat.",
      "Repeat until both adults are across, then both children cross together.",
    ],
  },
  {
    id: "p22", num: 22, chapter: 3, title: "Orchard Guess", type: "wordle", gems: 25,
    prompt: "Guess the five-letter word in 6 tries. Green is right place, gold is wrong place.",
    word: "MAPLE",
    hints: [
      "The tree on Hearthmere's lane drops these leaves.",
      "It begins with M and ends with E.",
      "The word is MAPLE.",
    ],
  },
  {
    id: "p23", num: 23, chapter: 3, title: "The Folded Cube", type: "spatial", gems: 25,
    prompt: "Which net folds into a cube? A cube has 6 faces, and opposite faces never share an edge.",
    spatial: {
      options: [
        { id: "A", label: "Net A: a straight row of 6 squares", ok: false },
        { id: "B", label: "Net B: a cross of 6 squares", ok: true },
        { id: "C", label: "Net C: 5 squares in a plus", ok: false },
        { id: "D", label: "Net D: a 2 by 2 block plus 1", ok: false },
      ],
    },
    hints: [
      "Count the squares first.",
      "A straight row of 6 overlaps when folded, and 5 squares cannot close a cube.",
      "The cross of 6 squares, Net B, folds into a cube.",
    ],
    answer: "B",
  },
  {
    id: "p24", num: 24, chapter: 3, title: "Quarter Past Three", type: "math", gems: 25,
    prompt: "Ivo's clock shows 3:15. What is the smaller angle, in degrees, between the hour and minute hands?",
    hints: [
      "At 3:00 the hour hand is at 90 degrees. Each minute it moves 0.5 degrees.",
      "At 3:15 the minute hand is at 90 degrees, and the hour hand has moved 7.5 degrees.",
      "The smaller angle is 7.5 degrees.",
    ],
    answer: "7.5",
    accept: ["7.5", "7.50", "15/2"],
  },
  {
    id: "p25", num: 25, chapter: 4, title: "Always Ahead", type: "riddle", gems: 30,
    prompt: "I am always in front of you, yet you never see me. I belong to tomorrow and never to yesterday. What am I?",
    choices: ["The future", "A shadow", "The wind", "A promise"],
    hints: [
      "Yesterday is already behind you.",
      "You walk toward it, but you cannot look back and see it.",
      "The answer is the future.",
    ],
    answer: "The future",
  },
  {
    id: "p26", num: 26, chapter: 4, title: "Supper Seats", type: "logic", gems: 35,
    prompt: "Ada, Ben, Cora, and Drew sit in seats 1 to 4 and each eat a different soup: tomato, leek, mushroom, or pea. Ada sits in seat 1. Drew does not eat pea. The leek eater sits immediately right of Ben. Cora eats tomato. Seat 4 is not mushroom. Ben does not eat pea. Match each person to a soup.",
    logic: {
      rows: ["Ada", "Ben", "Cora", "Drew"],
      cols: ["Tomato", "Leek", "Mushroom", "Pea"],
      solution: { Ada: "Pea", Ben: "Mushroom", Cora: "Tomato", Drew: "Leek" },
    },
    hints: [
      "Cora eats tomato. The leek eater sits immediately right of Ben, so Ben is not in seat 4.",
      "Ada is in seat 1, so Ben is seat 2 or 3. If Ben is seat 3, leek is seat 4. Try the remaining soups with the clues.",
      "The only fit is Ada pea, Ben mushroom, Cora tomato, Drew leek.",
    ],
  },
  {
    id: "p27", num: 27, chapter: 4, title: "Wrong Labels", type: "weigh", gems: 30,
    prompt: "Three sacks are labeled Apples, Pears, and Mixed. Every label is wrong. You may draw one fruit from one sack, without looking inside. Which labeled sack should you draw from to learn all three?",
    weigh: {
      labels: true,
      choices: ["Apples", "Pears", "Mixed"],
      answer: "Mixed",
    },
    hints: [
      "The sack labeled Mixed cannot be mixed, because every label is wrong.",
      "So the Mixed label is either all apples or all pears.",
      "Draw from the sack labeled Mixed. That fruit tells you the true contents, and the other two then fall into place.",
    ],
  },
  {
    id: "p28", num: 28, chapter: 4, title: "Sixteen Made True", type: "match", gems: 30,
    prompt: "These matchsticks read XVI = XIV. Move exactly 1 matchstick so the equation is true.",
    match: romanXVI,
    hints: [
      "The left side is already sixteen.",
      "On the right, XIV can become XVI by moving one upright stick.",
      "Move the I of XIV to the end, making XVI = XVI.",
    ],
  },
  {
    id: "p29", num: 29, chapter: 4, title: "The Honey Cart", type: "blocks", gems: 35,
    prompt: "Slide the blocks so the large honey cart reaches the gold exit at the bottom.",
    blocks: {
      w: 4, h: 4, exit: { x: 0, y: 2, w: 2, h: 2 },
      pieces: [
        { id: "cart", x: 0, y: 0, w: 2, h: 2, color: "#e0a14a" },
        { id: "v1", x: 2, y: 0, w: 1, h: 2, color: "#c4653a" },
        { id: "v2", x: 2, y: 2, w: 1, h: 2, color: "#8b4d6b" },
        { id: "a", x: 3, y: 0, w: 1, h: 1, color: "#3f6d78" },
        { id: "b", x: 3, y: 1, w: 1, h: 1, color: "#3f6d78" },
        { id: "h1", x: 0, y: 3, w: 2, h: 1, color: "#4f7d62" },
      ],
    },
    hints: [
      "The gold exit is the bottom-left 2 by 2 corner.",
      "The green bar and the plum block are blocking the cart's way down.",
      "Slide pieces into the empty squares until the cart can drop onto the exit.",
    ],
  },
  {
    id: "p30", num: 30, chapter: 4, title: "Tower Tiles", type: "letters", gems: 30,
    prompt: "Sera found tiles that read WRETO. They name the place Oswin keeps.",
    tiles: ["W", "R", "E", "T", "O"],
    hints: [
      "It is a tall stone building with a bell.",
      "The word begins with T and ends with R.",
      "The word is TOWER.",
    ],
    answer: "TOWER",
  },
  {
    id: "p31", num: 31, chapter: 4, title: "Mirror Count", type: "pattern", gems: 30,
    prompt: "What number comes next? 1, 11, 21, 1211, 111221, ?",
    sequence: ["1", "11", "21", "1211", "111221", "?"],
    choices: ["312211", "122111", "1112221", "212211"],
    hints: [
      "Read each term aloud as a count of digits.",
      "111221 is three 1s, two 2s, one 1.",
      "That reading is 312211.",
    ],
    answer: "312211",
  },
  {
    id: "p32", num: 32, chapter: 4, title: "Lock of Arrows", type: "rotate", gems: 30,
    prompt: "Tap tiles to rotate them. Point every arrow north to open the lock.",
    rotate: { size: 3, start: [1, 2, 3, 2, 0, 1, 3, 1, 2], goal: [0, 0, 0, 0, 0, 0, 0, 0, 0] },
    hints: [
      "Each tap turns one tile a quarter turn clockwise.",
      "Count how many taps each tile still needs: 1 needs 3, 2 needs 2, 3 needs 1, 0 needs none.",
      "The center tile already points north.",
    ],
  },
  {
    id: "p33", num: 33, chapter: 4, title: "Garden Plot", type: "tangram", gems: 35,
    prompt: "Fit the pieces into the garden plot. Drag to move, tap a selected piece to rotate.",
    tangram: {
      board: { w: 240, h: 200 },
      outline: "M40 40 H200 V160 H40 Z",
      pieces: [
        { id: "a", w: 80, h: 60, x: 8, y: 8, rot: 0, tx: 40, ty: 40, trot: 0, color: "#4f7d62" },
        { id: "b", w: 80, h: 60, x: 96, y: 8, rot: 0, tx: 120, ty: 40, trot: 0, color: "#c4653a" },
        { id: "c", w: 80, h: 60, x: 8, y: 76, rot: 0, tx: 40, ty: 100, trot: 0, color: "#e0a14a" },
        { id: "d", w: 80, h: 60, x: 96, y: 76, rot: 0, tx: 120, ty: 100, trot: 0, color: "#3f6d78" },
      ],
    },
    hints: [
      "The plot is a rectangle made of four equal beds.",
      "Each piece is the same size, so any bed can take any piece.",
      "Cover all four beds with no gaps.",
    ],
  },
  {
    id: "p34", num: 34, chapter: 5, title: "The Unrung Bell", type: "riddle", gems: 30,
    prompt: "I have a mouth but never speak. I hang above the town and wait for a hand. Strike me kindly and I sing; strike me cracked and I may fall. What am I?",
    choices: ["A bell", "A kettle", "A drum", "A door"],
    hints: [
      "The whole town has been listening for this.",
      "It lives in the tower, not the kitchen.",
      "The answer is a bell.",
    ],
    answer: "A bell",
  },
  {
    id: "p35", num: 35, chapter: 5, title: "Night Watch", type: "logic", gems: 40,
    prompt: "Four keepers watch four nights. Match each keeper to a night. Oswin watches after Pell. Sera watches Monday. Ivo watches Tuesday. Pell watches Wednesday. Nights are Monday to Thursday.",
    logic: {
      rows: ["Oswin", "Pell", "Sera", "Ivo"],
      cols: ["Monday", "Tuesday", "Wednesday", "Thursday"],
      solution: { Oswin: "Thursday", Pell: "Wednesday", Sera: "Monday", Ivo: "Tuesday" },
    },
    hints: [
      "Sera watches Monday and Pell watches Wednesday.",
      "Oswin watches after Pell, so Oswin watches Thursday.",
      "Ivo watches the remaining night, Tuesday.",
    ],
  },
  {
    id: "p36", num: 36, chapter: 5, title: "The Light Weight", type: "weigh", gems: 35,
    prompt: "Nine brass weights, one lighter. Use the balance at most twice, then tap the light weight.",
    weigh: { count: 9, odd: "light", maxWeighs: 2, oddIndex: 4 },
    hints: [
      "Again, split into three groups of three.",
      "The lighter side, or the leftover group if they balance, holds the light weight.",
      "A second weighing finds it. Here weight 5 is light.",
    ],
  },
  {
    id: "p37", num: 37, chapter: 5, title: "Spice Guess", type: "wordle", gems: 30,
    prompt: "Guess the five-letter word in 6 tries.",
    word: "CLOVE",
    hints: [
      "Nessa keeps these in a tiny jar for baking.",
      "It begins with C and ends with E.",
      "The word is CLOVE.",
    ],
  },
  {
    id: "p38", num: 38, chapter: 5, title: "Which Way the Key", type: "spatial", gems: 35,
    prompt: "A key points right. It is turned 90 degrees clockwise, then 180 degrees, then 90 degrees clockwise again. Which way does it point now?",
    spatial: {
      options: [
        { id: "A", label: "Right", ok: false },
        { id: "B", label: "Left", ok: true },
        { id: "C", label: "Up", ok: false },
        { id: "D", label: "Down", ok: false },
      ],
    },
    hints: [
      "A quarter turn clockwise from right points down.",
      "A half turn from down points up.",
      "One more quarter turn clockwise from up points right.",
    ],
    answer: "A",
  },
  {
    id: "p39", num: 39, chapter: 5, title: "Festival Buns", type: "math", gems: 35,
    prompt: "Nessa baked buns in trays of 6. After filling as many full trays as she could, 4 buns remained. She baked 40 buns. How many full trays did she fill?",
    hints: [
      "Subtract the 4 leftover buns first.",
      "40 - 4 = 36 buns went into full trays.",
      "36 divided by 6 is 6 full trays.",
    ],
    answer: "6",
  },
  {
    id: "p40", num: 40, chapter: 5, title: "Hidden Word", type: "letters", gems: 35,
    prompt: "The ledger's crossed-out word is PREPACL. Rearrange it to name the part Oswin removed.",
    tiles: ["P", "R", "E", "P", "A", "C", "L"],
    hints: [
      "It is the swinging piece inside a bell.",
      "The word begins with C and ends with R.",
      "The word is CLAPPER.",
    ],
    answer: "CLAPPER",
  },
  {
    id: "p41", num: 41, chapter: 5, title: "Last Pantry", type: "slide", gems: 35,
    prompt: "Slide the tiles into order 1 to 8 with the empty space last.",
    slide: { size: 3, tiles: [1, 2, 3, 4, 5, 6, 7, 0, 8] },
    hints: [
      "Only 8 and the blank are out of place.",
      "Slide 8 left into the empty space.",
      "The blank should finish in the bottom-right corner.",
    ],
  },
  {
    id: "p42", num: 42, chapter: 5, title: "Mended Sign", type: "tangram", gems: 40,
    prompt: "Fit the pieces into the mended shop sign. Drag to move, tap a selected piece to rotate.",
    tangram: {
      board: { w: 240, h: 200 },
      outline: "M50 50 H190 V90 H150 V150 H90 V90 H50 Z",
      pieces: [
        { id: "a", w: 140, h: 40, x: 8, y: 8, rot: 0, tx: 50, ty: 50, trot: 0, color: "#c4653a" },
        { id: "b", w: 60, h: 60, x: 160, y: 56, rot: 0, tx: 90, ty: 90, trot: 0, color: "#e0a14a" },
      ],
    },
    hints: [
      "The sign is a T shape.",
      "The long bar is the top, and the square is the stem.",
      "Snap the bar across the top and the square beneath its middle.",
    ],
  },
  {
    id: "b01", num: 43, chapter: 0, bonus: true, title: "Bonus: Soft Footfalls", type: "riddle", gems: 20,
    prompt: "The more you take, the more you leave behind. What am I?",
    choices: ["Footsteps", "Coins", "Breaths", "Days"],
    hints: [
      "Think of a walk through flour dust.",
      "Taking them means making them.",
      "The answer is footsteps.",
    ],
    answer: "Footsteps",
  },
  {
    id: "b02", num: 44, chapter: 0, bonus: true, title: "Bonus: Hard Slide", type: "slide", gems: 30,
    prompt: "Slide the tiles into order 1 to 8 with the empty space last.",
    slide: { size: 3, tiles: [2, 0, 3, 1, 5, 6, 4, 7, 8] },
    hints: [
      "Get 1 into the top-left first.",
      "Then settle the top row, then the middle.",
      "Finish the bottom row last.",
    ],
  },
  {
    id: "b03", num: 45, chapter: 0, bonus: true, title: "Bonus: Star Fit", type: "tangram", gems: 30,
    prompt: "Fit the two pieces into the diamond sign.",
    tangram: {
      board: { w: 240, h: 200 },
      outline: "M120 30 L200 100 L120 170 L40 100 Z",
      pieces: [
        { id: "a", w: 80, h: 70, x: 8, y: 8, rot: 0, tx: 80, ty: 65, trot: 0, color: "#8b4d6b" },
        { id: "b", w: 80, h: 70, x: 100, y: 8, rot: 0, tx: 80, ty: 100, trot: 0, color: "#3f6d78" },
      ],
    },
    hints: [
      "The diamond can be split across the middle.",
      "One piece sits high, one sits low.",
      "Cover the diamond with both pieces.",
    ],
  },
  {
    id: "b04", num: 46, chapter: 0, bonus: true, title: "Bonus: Amber Guess", type: "wordle", gems: 25,
    prompt: "Guess the five-letter word in 6 tries.",
    word: "AMBER",
    hints: [
      "It is a warm resin color, like late sun.",
      "It begins with A and ends with R.",
      "The word is AMBER.",
    ],
  },
  {
    id: "b05", num: 47, chapter: 0, bonus: true, title: "Bonus: Window Panes", type: "match", gems: 30,
    prompt: "The 2 by 2 window uses 12 matchsticks. Tap a stick to lift it, then tap a gap to place it. Move exactly 4 matchsticks so that exactly 2 small squares remain. Spare gaps sit below the window.",
    match: {
      sticks: grid2x2(),
      slots: [
        { id: "x1", x1: 40, y1: 188, x2: 110, y2: 188 },
        { id: "x2", x1: 120, y1: 188, x2: 190, y2: 188 },
        { id: "x3", x1: 200, y1: 150, x2: 200, y2: 188 },
        { id: "x4", x1: 230, y1: 150, x2: 230, y2: 188 },
      ],
      moves: 4,
      solution: ["h00", "h10", "v00", "v01", "h11", "h21", "v11", "v12", "x1", "x2", "x3", "x4"],
    },
    hints: [
      "Leave the top-left pane and the bottom-right pane.",
      "The four sticks to move are the ones that belong only to the other two panes.",
      "Park h01, h20, v02, and v10 in the spare gaps.",
    ],
  },
  {
    id: "b06", num: 48, chapter: 0, bonus: true, title: "Bonus: Tea Logic", type: "logic", gems: 30,
    prompt: "Three cups: one tea, one cocoa, one cider. The tea is not left. The cocoa is not right. The cider is in the middle. Match each place to a drink.",
    logic: {
      rows: ["Left", "Middle", "Right"],
      cols: ["Tea", "Cocoa", "Cider"],
      solution: { Left: "Cocoa", Middle: "Cider", Right: "Tea" },
    },
    hints: [
      "Cider is already known to be in the middle.",
      "Tea is not left, so tea is on the right.",
      "Cocoa takes the left cup.",
    ],
  },
];

export const PUZZLE_BY_ID = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));
export const STORY_PUZZLES = PUZZLES.filter((p) => !p.bonus);
export const BONUS_PUZZLES = PUZZLES.filter((p) => p.bonus);
