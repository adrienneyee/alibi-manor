# Pin Picnic

A cozy, thought-free unwinding game. Tap coloured pins to take apart little picnic toys, fill matching trays, and watch each piece tumble away.

No timers, no lives, and no harsh fails. Progress stays in the browser.

This is a static client-side app. It does not need a backend.

## Play locally

```bash
python3 -m http.server 4174 --bind 127.0.0.1
```

Open `http://127.0.0.1:4174`.

## Levels

`js/levels.js` holds 36 handcrafted objects with a gentle difficulty ramp. Colour counts are always multiples of three so every tray can finish cleanly.

Check the bank with:

```bash
npm run verify
```
