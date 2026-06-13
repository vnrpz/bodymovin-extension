# CLAUDE.md

Guidance for working in this repository.

## What this project is

**Bodymovin for Telegram Stickers** (`bodymovin-tg`) is an Adobe After Effects
extension, forked from [bodymovin](https://github.com/airbnb/lottie-web), that
exports AE compositions as Telegram animated stickers in the compressed **`.tgs`**
format (a gzipped Lottie JSON). It enforces Telegram's sticker constraints and
ships as a CEP (Common Extensibility Platform) panel.

## Architecture

The project has two halves that talk to each other over the CEP bridge
(`CSInterface` events + `evalScript`):

1. **Panel UI** (`src/`) — a React 15 + Redux + redux-saga app rendered inside the
   CEP panel (webpack 1 build). It manages composition selection, per-composition
   export settings, preview, fonts, and triggers renders.
2. **ExtendScript host** (`bundle/jsx/`) — runs inside After Effects. It walks the
   AE project/composition model, serializes layers/shapes/keyframes to Lottie JSON,
   validates Telegram constraints, gzips the result, and writes the `.tgs` file.

### Render / export flow

```
UI (Render) ──evalScript──▶ bm_compsManager.renderComposition
        └▶ bm_renderManager.render  (builds Lottie exportData, tgs:1)
              └▶ bm_dataManager.saveData
                    ├─ validates Telegram constraints (size / fps / duration / layers)
                    └─ sends `tg:compress` event ──▶ UI saga (DataCompressorHelper, zlib gzip)
                          └▶ evalScript bm_dataManager.dataCompressed(base64)
                                ├─ base64-decodes to binary
                                ├─ enforces 64 KB limit
                                └─ writes the .tgs file
```

### Key files

- `src/redux/` — actions / reducers / sagas / selectors. `actionTypes.js` is the
  source of truth for action names.
- `src/helpers/CompositionsProvider.js` — the CEP event <-> Redux glue (listens for
  host events, dispatches `evalScript` calls).
- `src/helpers/DataCompressorHelper.js` — gzips the Lottie JSON for `.tgs`.
- `src/helpers/stickerConstraints.js` — pure, shared Telegram constraint rules used
  by the UI to warn about non-compliant comps *before* rendering. Mirror of the
  composition-level checks in `dataManager.jsx`.
- `bundle/jsx/renderManager.jsx` — orchestrates serialization of a composition.
- `bundle/jsx/dataManager.jsx` — final validation, gzip handoff, file write.
- `bundle/jsx/compsManager.jsx` — exposes the project's compositions to the panel.

### Telegram sticker constraints

Enforced in `bundle/jsx/dataManager.jsx` (`saveData`) and mirrored for early UI
warnings in `src/helpers/stickerConstraints.js`:

- Dimensions: `512x512` (or `100x100` for the set thumbnail; or one side `512`,
  the other a multiple of 16 in `[512, 832]`).
- Framerate: exactly `30` or `60` FPS.
- Duration: `<= 3` seconds.
- No 3D layers, time stretch/remap, solids, images, text, video, masks,
  auto-orient, repeaters, star shapes, or gradient strokes.
- Final `.tgs` file: `<= 64 KB`.

If you change a rule in one place, update the other so the pre-render warning and
the render-time error stay consistent.

## Build & develop

Tooling is legacy (webpack 1 / React 15 / jest 17) and is sensitive to the Node
version — use the version that successfully installs `node_modules` for this repo.

```
npm install
npm test                 # jest unit tests
npm run build            # builds the player, bundles the panel into ./build
npm start                # dev server for the panel
npm run start-dev        # dev server + gulp watch into the CEP extensions folder
```

`gulpfile.js` builds the player and copies the panel into the local Adobe CEP
extensions directory; the manifest lives in `bundle/CSXS/manifest.xml`.
