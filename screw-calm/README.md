# Pin Picnic

A cozy, thought-free 3D unwinding game. Turn little picnic toys, tap coloured screws on every side, fill matching toolboxes, and watch each piece tumble away.

No timers, no lives, and no harsh fails. Progress stays in the browser.

This is a static client-side app. It does not need a backend.

## Play locally

```bash
python3 -m http.server 4174 --bind 127.0.0.1
```

Open `http://127.0.0.1:4174`.

## Levels

`js/levels.js` holds 36 handcrafted 3D toys with a gentle difficulty ramp. Colour counts are always multiples of three so every toolbox can finish cleanly. The scene uses a bundled copy of three.js.

Check the bank with:

```bash
npm run verify
```
