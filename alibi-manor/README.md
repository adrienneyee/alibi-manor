# Alibi Manor

A mobile-friendly logic mystery. Place every guest on a walled floor plan, then name the one person who was alone with the victim.

This is a static client-side game. Progress is saved in the browser.

## Play locally

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173`.

## Puzzle bank

`js/puzzles.js` holds 36 verified cases at each of Medium, Hard, Expert, and Diabolical. Every case is a 9×9 house with one solution that a deduction solver can reach. Medium seats 6 people and leans on room and furniture clues. Hard seats 7 people, Expert 8, and Diabolical 9.

Regenerate with:

```bash
npm run generate
node scripts/polish-puzzles.mjs
npm run verify
```
