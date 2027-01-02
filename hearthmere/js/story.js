export const CHAPTERS = [
  { id: 1, name: "The Silent Bell", blurb: "Wren and Tamsin arrive in Hearthmere." },
  { id: 2, name: "Market Day", blurb: "Stalls, clocks, and careful questions." },
  { id: 3, name: "Hill and Mill", blurb: "Gardens, flour, and a locked loft." },
  { id: 4, name: "The Tower Stair", blurb: "The bellkeeper's quiet workshop." },
  { id: 5, name: "The Quiet Hour", blurb: "The last clues, and a gentle reveal." },
];

export const STORY = [
  {
    scene: "road",
    chapter: 1,
    lines: [
      { who: "Tamsin Reed", text: "Hearthmere at last. The map promised a bell that sings at dusk. I hear only cart wheels." },
      { who: "Wren Calder", text: "Then the quiet is the first clue. Let us walk in gently, and listen before we ask." },
      { who: "Mayor Elowen", text: "Travelers! Forgive the hush. Our evening bell has gone silent, and the town is tying itself in knots." },
      { who: "Mayor Elowen", text: "If you solve the little puzzles our folk love to share, they may tell you what they saw. Tap the scenery, too. Hearthmere hides spare hint coins." },
    ],
  },
  {
    scene: "inn",
    chapter: 1,
    after: 3,
    lines: [
      { who: "Innkeeper Bramble", text: "Rooms are ready. The kettle is fussy, and so is my memory. Help me with the cups, and I will tell you who last asked after the bell." },
    ],
  },
  {
    scene: "bakery",
    chapter: 1,
    after: 6,
    lines: [
      { who: "Baker Nessa", text: "Flour on the stair, that I remember. Someone climbed toward the loft the night the bell failed. First, unscramble my shop sign. The wind has been rude." },
    ],
  },
  {
    scene: "market",
    chapter: 2,
    after: 8,
    lines: [
      { who: "Tamsin Reed", text: "Nessa saw flour dust on the tower stair, not the mill road. Someone carried a sack upward." },
      { who: "Wren Calder", text: "Then the market may have sold that sack. Let us ask, and enjoy the puzzles while we do." },
    ],
  },
  {
    scene: "clocks",
    chapter: 2,
    after: 13,
    lines: [
      { who: "Clockmaker Ivo", text: "My shop faces the tower. I heard no theft, only a careful unhooking, like a person who did not wish to wake the pigeons." },
    ],
  },
  {
    scene: "garden",
    chapter: 3,
    after: 18,
    lines: [
      { who: "Gardener Pell", text: "The bellkeeper walks my path at dawn. Last week he asked whether bronze can crack if the clapper is too eager. Odd question for a man who loves ringing." },
    ],
  },
  {
    scene: "mill",
    chapter: 3,
    after: 23,
    lines: [
      { who: "Miller Hobb", text: "A sack of mine went missing, then came back heavier. I thought it was damp grain. It clinked." },
    ],
  },
  {
    scene: "library",
    chapter: 4,
    after: 28,
    lines: [
      { who: "Archivist Sera", text: "The tower ledger notes a hairline crack, written in a careful hand, then crossed out. Someone hoped the festival would not panic." },
    ],
  },
  {
    scene: "tower",
    chapter: 4,
    after: 33,
    lines: [
      { who: "Bellkeeper Oswin", text: "You have been kind to this town. Ask me your last puzzles, and I will not hide behind the hush any longer." },
    ],
  },
  {
    scene: "ending",
    chapter: 5,
    after: 42,
    lines: [
      { who: "Bellkeeper Oswin", text: "I took the clapper. The bell has a crack no wider than a hair. If we rang it through the festival, it might have fallen." },
      { who: "Bellkeeper Oswin", text: "I hid the clapper in Hobb's returned sack and wrote to a bronze-smith in the next valley. I meant to tell Elowen after the repair. I waited too long." },
      { who: "Mayor Elowen", text: "Then the mystery is a kindness that forgot to speak. We will mend the bell in daylight, and the festival will keep its quieter music." },
      { who: "Tamsin Reed", text: "A silent bell, a careful friend, and a town that loves a puzzle. I think I shall like Hearthmere." },
      { who: "Wren Calder", text: "So shall I. The case is closed, and the hint coins may rest. Whenever you wish, the puzzle index will let you play any solved riddle again." },
    ],
  },
];

export const AFTER_PUZZLE = {
  p08: { who: "Wren Calder", text: "The inn, the bakery, and the road all point toward the tower. Market day should tell us more." },
  p16: { who: "Tamsin Reed", text: "Ivo heard care, not a smash. Whoever climbed the stair meant to protect something." },
  p24: { who: "Wren Calder", text: "A cracked bell, a heavy sack, a dawn walk. The pieces are beginning to sit together." },
  p33: { who: "Tamsin Reed", text: "Sera's ledger and Oswin's hush belong to the same worry. One more climb." },
};
