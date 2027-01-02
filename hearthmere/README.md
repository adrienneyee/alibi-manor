# Hearthmere

A cozy, original puzzle-adventure. Wren Calder and assistant Tamsin Reed visit the town of Hearthmere, where residents share riddles, logic grids, matchstick tricks, sliding tiles, and more.

This is a static client-side game. Progress is saved in the browser.

## Play locally

```bash
python3 -m http.server 4174 --bind 127.0.0.1
```

Open `http://127.0.0.1:4174`.

## Puzzle bank

`js/puzzles.js` holds the story puzzles plus optional bonus puzzles. Each puzzle has a gem value, three escalating hints, and one unambiguous solution.

Verify the bank with:

```bash
npm run verify
```
