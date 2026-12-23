# Gizmo, the FreshLease mascot

Gizmo is Shaun's own robot character from his portfolio, dressed here as a cleaner: pink scrubs, goggles on his forehead and a FreshLease spray bottle.

In the hero he runs live. `js/mascot.js` loads this model and plays a routine of moves: hop, spray, dance, spin, skip, flip, moonwalk, wave and shimmy. Clicking him makes him jump or flip. The still image `img/gizmo-cleaner.webp` shows while he loads, and it stays for people who prefer reduced motion and for browsers that can't draw 3D.

## Files

| File | What it is |
|---|---|
| `gizmo-cleaner.js` | The model: body, scrubs, goggles, spray bottle, pose, moves and lighting |
| `render.html` | Renders him once and crops the image. Open it through a local server to preview |
| `render.cjs` | Saves a fresh still image, `img/gizmo-cleaner.webp` |
| `lib/` | three.js r-module build and two add-ons (MIT licence) |

## Make a new still image

1. From the repo root, run `node mascot/render.cjs`. It needs Node and Playwright with Chromium.
2. Add a camera angle to turn him, e.g. `node mascot/render.cjs 0` for straight on. The default is `0.3`.
3. If the image size changes, update `width` and `height` on the hero `<img>` in `index.html`.

To preview in a browser, run `python3 -m http.server` in the repo root and open http://localhost:8000/mascot/render.html.

## Change him

Each of these is a section in `gizmo-cleaner.js`:

- **Pose:** `POSE` in the "standing pose" section. Values are arm angles in radians: `rx` raises the bottle arm forward, `rz` swings it out, `bendR` bends the elbow. The `L` values are for the other arm.
- **Scrubs colour:** `C.scrub` and `C.trim` in the "outfit" section.
- **Goggles:** the "goggles" section.
- **Bottle and mist:** the "standing pose" section, after `POSE`.
- **Moves:** `MOVES`. The order he plays them in is `routine` in `js/mascot.js`.
