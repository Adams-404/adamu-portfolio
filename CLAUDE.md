# CLAUDE.md

Conventions for AI coding assistants working in this repo. This is the personal 3D résumé of
Muhammad Adamu Aliyu (Adams): a fixed 3D portrait behind scrollable HTML (About, résumé, works).
`README.md` explains the project for humans; this file records the gotchas.

## Layout

- **[`web/`](web)**: the front-end app. Every code convention here lives inside it.
- **[`tutor/`](tutor)**: deploy and model tutorials, kept for reference.
- **[`docs/`](docs)**: brief, build findings and the README preview.
- **`sudo3d.glb`** sits at the repo root, gitignored. It is the 37 MB original export; the
  optimised derivative in `web/public/models/me.glb` is what ships.

Paths below are relative to `web/`; npm commands run inside `web/`. Docs like `LICENSE`,
`NOTICE` and this file sit at the repo root.

## Commands

```bash
cd web
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + bundle to dist/
npm run preview
npm run typecheck  # tsc -b
npm run lint       # ESLint; any in the scene code is allowed
```

No tests. After changes, verify visually in a browser; headless screenshots need
`--enable-unsafe-swiftshader`.

## Architecture

- Pure front-end SPA: `index.html` -> `src/main.tsx` -> `src/App.tsx`, one fixed `<Canvas>` plus
  a scrollable HTML overlay. No backend, no router.
- 3D: `src/scene/Scene.tsx` loads `public/models/me.glb`, measures its bounding box on load and
  derives every camera stop from that height. Lighting comes from `src/scene/Env.tsx`
  (`public/textures/env.hdr` as IBL).
- Content: `Hero` in `App.tsx` (`COPY`), `src/ui/Resume.tsx` (timeline), `src/ui/Works.tsx`
  (gallery and detail modal).
- State: `src/store.ts` (zustand). It also carries `gaze`, the viewport-normalised point the
  character turns toward while a hero sticker is hovered.
- Life: `src/scene/Eyes.tsx` (blink), `src/scene/Sparkles.tsx` (dust motes),
  `src/ui/Stickers.tsx` (hero notes) and `src/ui/CursorSparkles.tsx` (pointer trail).
- The film grain overlay (`NoiseOverlay.tsx`) is present but commented out of `App.tsx`; it read
  as a paper texture over the model. Do not re-enable it without checking the render.

## The model

The glb is a single static mesh: one node, one mesh, no cameras, no animations, no skin, no
separate eye meshes. It is 0.85 units tall with its base at `y = 0` and faces `+Z`.

- Camera stops are procedural. `HERO_STOP`, `NODE_STOPS` and `WORKS_STOP` in `Scene.tsx` are
  expressed in model heights: `az`, `el`, `dist`, `x` (sideways look offset) and `look` (look
  height). The scroll value `p` runs from `-1` at the hero through the stops to the works panel.
- The camera count follows `FOCUS_POINTS` in `src/data/focusPoints.ts`. Keep it in sync with
  `Resume.tsx` entries.
- There are no eye meshes: the eyes are painted into the base colour texture, so there is
  nothing to rotate. `src/scene/Eyes.tsx` blinks by sweeping a feathered, skin-tinted patch
  down over each eye; the eye centres and colours live in `src/data/faceAnchors.ts` (measured by
  raycasting the glb). Re-measure those if the model changes, or the lids land off the eyes.
  `window.__eyeClose(1)` (DEV only) holds the lids shut for a check.
- The `eye*` lookup code in `Scene.tsx` stays in place and activates if a future model has
  separate eye meshes.
- The original file is optimised with glTF Transform: quantise, WebP textures at 2048 px, no
  simplification, no Draco or meshopt decoder. Result: 37 MB to 1.3 MB. Re-run the command in
  `README.md` if the source model changes.

## Rendering notes

- `<EffectComposer>` order is DepthOfField -> Bloom -> SMAA. Keep that order.
- Depth of field is intentionally shallow on the face so the render stays sharp. A wider bokeh
  makes the portrait look blurry; check a screenshot before changing it.
- `shadows={PCFShadowMap}` on the Canvas; the character casts and receives.
- `base: './'` in `vite.config.ts`; public assets are joined with `import.meta.env.BASE_URL`.
- The sticker layer is fixed at `z-index: 11`, above `.content` (10). The hero section is a
  full-height box that would otherwise swallow the clicks, so the layer keeps
  `pointer-events: none` and only the buttons opt back in.
- Stickers hide below 880 px wide (they crowd the About copy), and the pointer trail plus the
  blink respect `prefers-reduced-motion`.

## Content

- Works list and section covers: `src/data/works.ts`. `SECTION_COVERS` is empty, so each gallery
  card uses the big-number gradient fallback.
- Work details: one `src/content/works/<slug>.md` per item, linked by `slug`. The format lives
  in `src/data/workDocs.ts`.
- Résumé entries and social links: `src/ui/Resume.tsx`.
- Copy rules: English only, no em dashes (use "..."), no "full-stack", no "founder" wording, no
  slogan-style phrasing.
- Personal content is not covered by MIT; see `NOTICE`.
