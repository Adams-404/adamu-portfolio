# Findings log — 3D résumé personalisation

Running log of what was investigated, what was decided, and where the work stopped.
Last updated: 2026-12-03.

If you are an agent picking this up: read this file, then [`docs/BRIEF.md`](BRIEF.md)
(the user's answers to `PERSONALIZE.md`), then continue with [§7 Next steps](#7-next-steps-where-to-start).

---

## 1. The model: `sudo3d.glb` (repo root, 37,145,028 bytes)

Inspected by parsing the GLB container directly (JSON chunk + BIN chunk):

| Property | Value |
| --- | --- |
| glTF version | 2.0 |
| Generator | Khronos glTF Blender I/O v4.0.43 |
| Extensions | `KHR_materials_specular` (optional; no required extensions) |
| Scenes / nodes | 1 scene, **1 node** (`node_0`) |
| Meshes | **1** mesh, 1 primitive, `TRIANGLES`, 50,000 tris, 31,007 verts |
| Attributes | `POSITION`, `NORMAL`, `TEXCOORD_0` (u16 indices) |
| Materials | **1** (`Material.001`), baseColor + normal + metallicRoughness, `OPAQUE`, doubleSided |
| Textures | 3 × **4096×4096 PNG** = 34.2 MB of the 37 MB |
| Cameras | **0** |
| Animations | **0** (no `CameraAction`, no `manAction`) |
| Skins | **0** (static mesh, not rigged) |
| Named things | only `node_0`, `Material.001`, texture names — **no `focus-0…N`, no `focus-works`, no `focus-start`, no `eye*`** |
| Bounds (Y-up, world) | x −0.413…0.432, y **0…0.846**, z −0.276…0.254 → ~0.85 units tall, base sits on y = 0 |

**Consequences** (this is why the scene had to be reworked):

- The original `Scene.tsx` drives the camera from the glb's baked `CameraAction` clip and
  places focus anchors by object name. None of that exists in `sudo3d.glb`, so the old scene
  would render the model but the camera would never move and no focus would be found.
- The user chose **path (b)**: rework the scene so the camera does **not** depend on the
  baked animation. The camera is now procedural (see §3).
- No `eye*` mesh exists → the eye-follows-cursor effect is dormant. The code path was kept
  (it is generic and would activate automatically if a future model has a mesh named `*eye*`).
- The user approved optimisation: Draco/meshopt + texture compression.

Model appearance: the base-colour texture is a photogrammetry-style atlas (many eyes/faces,
warm browns, dark cloth), i.e. a **scanned object/creature**, not a stylised character. Because
the framing is bbox-derived, no manual authoring of camera stops inside the model was needed.

## 2. Codebase findings

### How the original scene found things in the glb (now removed)

`web/src/scene/Scene.tsx` used `useGLTF` and looked up objects **by name**:

- `CameraAction` animation clip → camera path; total frames read from `clip.duration * 24`
- `focus-start` / `focus-0` → hero focus anchor (empty)
- `focus-1 … focus-N` → one focus anchor per résumé entry, listed in
  `web/src/data/focusPoints.ts` (single source of truth shared with `Resume.tsx`)
- `focus-works` → works-section anchor (falls back to the last timeline node)
- any mesh named `*eye*` → eye tracking (left/right derived from local x for the cross-eyed effect)
- per-anchor `userData.dofBokeh / dofFocusRange / dofEnabled` (written by intro3d) → DoF per stop

### Scroll → frame mapping (kept)

- Node count `M = FOCUS_POINTS.length` (was 5; **now 4**).
- `FRAMES_PER_NODE = 50`, `FPS = 24`; résumé range = `M * 50` frames.
- `WORKS_ENTRANCE = 50` frames for the gallery sliding up, then horizontal travel.
- `NODE_LINE = 0.3` — an entry locks to a node when its top crosses 30% of the viewport.
- `dwell = 0.35` — pauses the scroll→index mapping near a node.
- DOM contract: résumé entries carry `data-point="focus-N"`, the gallery is `.wk-gallery`.
- Smoothing is disabled during the works entrance so the pinned horizontal scroll tracks 1:1.

### Other structural facts

- Single-page, no router: `index.html` → `src/main.tsx` → `src/App.tsx` (fixed `<Canvas>` +
  scrollable HTML overlay: Hero → `Resume.tsx` → `Works.tsx`).
- `src/data/workDocs.ts` inlines `src/content/works/*.md` at build time via
  `import.meta.glob(..., { query: '?raw', eager: true })`; frontmatter is parsed by hand.
- `public/works/*` is gitignored except `public/works/covers/` (section covers).
- `vite.config.ts`: `base: './'` (relative output, works in a subdirectory), dev port 5173,
  `host: true`.
- Build: `tsc -b && vite build` → `web/dist`. Lint: ESLint 10, Node 20 required.
- Deploy workflow `.github/workflows/deploy.yml` publishes `web/dist` to GitHub Pages on
  push to `main` (and via `workflow_dispatch`).
- Pre-existing lint warnings (not errors): unused `fogBlur` / `heroGradientOpacity` in
  `App.tsx`, and a `react-refresh` warning in `SocialIcons.tsx`.

### Bilingual removal (done earlier, for context)

The app originally shipped `zh` + `en` locales with a hidden toggle. All Chinese strings,
comments, the `zh` locale, `[lang='zh']` CSS rules, the Chinese webfont and the Chinese
tutorial folders were removed/translated. Verified: 0 CJK characters in the built JS/CSS/HTML
(the one `grep` hit in the bundle is a false positive inside a minified font-metrics table).

## 3. Decisions taken

| Decision | Why |
| --- | --- |
| **Path (b): procedural camera** | `sudo3d.glb` has no camera clip and no anchors; path (a) would need intro3d re-export of a model we cannot edit. |
| Camera stops derived from the model **bbox** | The model is one static mesh with unknown orientation; bbox framing is robust and re-usable for any future model. |
| Keep the `eye*` lookup | Dormant on this model; costs ~40 lines; activates automatically if the model gains eye meshes. |
| Keep `me.glb` as the filename | Avoids touching `useGLTF.preload`, docs and every path reference; the file is replaced with the optimised user model. |
| Optimise to WebP textures ≤ 2048 px | 34.2 MB of 4K PNGs is unusable on mobile; WebP is supported by three's `GLTFLoader` natively (`EXT_texture_webp`). |
| No Draco/meshopt **yet** | Both require wiring a decoder (`DRACOLoader` / `MeshoptDecoder`) into `useGLTF`; texture resize alone should get the file to a few MB. Revisit if size is still > 5 MB. |
| `sudo3d.glb` stays gitignored at the repo root | 37 MB original; the optimised derivative is what ships. |
| 4 résumé entries | User's answer; `FOCUS_POINTS` must have exactly 4 names. |

## 4. Web research findings (with sources)

Searched dev.to for production experience on GLB payloads, decoding and mobile frame rates.
What it changed here:

- **Compression is not optional.** Alicia lu measured one model going from 319,648 →
  130,296 bytes with meshopt at identical decoded vertices, and the fresh-URL first-frame median
  dropping 35.7 ms → 17.6 ms (20 local WebGPU trials).
  → We compress textures hard rather than shipping 34 MB.
  [Three.js GLB Loading: Cache, Decode and the First GPU Frame](https://dev.to/alicia_lu/threejs-glb-loading-cache-decode-and-the-first-gpu-frame-51kf)
- **Texture budget dominates.** Sliven cut 54 models from 220+ MB to 15 MB for a 60 fps
  Three.js game; the wins came from texture resolution and format, not triangle count.
  → We keep 50k tris and shrink textures instead.
  [How I Compressed 54 3D Models from 220+ MB Down to 15 MB for a 60fps Three.js Power-Grid Tower Defense](https://dev.to/slivenred/how-i-compressed-54-3d-models-from-220-mb-down-to-15-mb-for-a-60fps-threejs-power-grid-tower-5ab3)
- **Laptop FPS ≠ phone FPS.** DEVLYO's write-up on the 60 fps / 12 fps gap is the reason the
  mobile branches (pullback, timeline shift, no eye tracking) exist and why we test small.
  [Your Three.js demo runs at 60 fps on your laptop and 12 fps on a phone. Here's why.](https://dev.to/devlyo/your-threejs-demo-runs-at-60-fps-on-your-laptop-and-12-fps-on-a-phone-heres-why-2peh)
- **Draco reorders vertices**, which breaks anything that relies on vertex order (e.g. picking
  by index). We don't rely on vertex order, but it is another reason to prefer texture-first
  optimisation. (Yogaway, 222-pose yoga viewer: splitting clips and the Draco reordering caveat.)
  [Building a 3D yoga anatomy viewer for the web, with 222 poses and no giant animation download](https://dev.to/yogaway/building-a-3d-yoga-anatomy-viewer-for-the-web-with-222-poses-and-no-giant-animation-download-1opa)

## 5. Tooling available in this environment

- Node 20 + npm, `npx @gltf-transform/cli` **4.5.1** (works), ImageMagick 7 (`magick`), Python 3
  with Pillow 12.
- `/usr/bin/google-chrome` present. Headless `--screenshot` captures DOM but **not** the WebGL
  canvas reliably (returns a ~6 KB blank frame). Playwright was installed via pip to drive
  Chrome and wait for a signal before screenshotting.
- Dev server: **http://localhost:5175/** (5173/5174 are occupied by unrelated local apps).
- `gh` authenticated as `Adams-404` (repo scope), git protocol SSH.
- Public repo created, **nothing pushed**: https://github.com/Adams-404/sudo-3d-resume

## 6. Gotchas discovered

- The GLB's accessor `min`/`max` for `POSITION` is in glTF space (Y-up conversion applied by the
  exporter), so raw accessor bounds and `Box3.setFromObject` differ. Always frame with `Box3`.
- `docs/preview.jpg` was a screenshot of the original author's site; it is now a screenshot of
  this build.
- Em dashes and the words "full-stack"/"founder" are banned in site copy by the user; use "..."
  instead. Check every string you add.
- Headless Chrome needs Playwright plus `--enable-unsafe-swiftshader`; a plain `--screenshot` run
  gives a blank image.
- A screenshot taken 9 s after load can catch the depth of field mid-settle and look blurry. Wait
  at least 12 s, or move the mouse once, before judging sharpness.
- The visible "cut" at the bottom of the bust is the flat base of the mesh. It is hidden by
  framing, not by geometry: keep `look` above `dist * tan(fov / 2)` so the frame bottom sits above
  `y = 0`.

## 7. Session log: 2026-12-03, personalisation pass

Everything in the brief is in place and pushed. What changed after the first personalisation
commit:

- **Sharpness.** The depth of field was the blur: hero and timeline stops now use `bokeh: 1` and
  `range: 1.6`, so the portrait is sharp. Works keeps a light `bokeh: 5`. Check a screenshot before
  raising it again.
- **Paper texture removed.** The `NoiseOverlay` film grain is commented out in `App.tsx` (the file
  is still there). It read as a paper texture over the model.
- **Framing.** The model is framed so its flat base never shows. Stops are `HERO_STOP`
  (`dist 2.0`, `look 0.63`), four procedural node stops (`dist ~2.3`, `look 0.64`) and
  `WORKS_STOP` (`dist 2.4`, `look 0.7`, shifted left so the card panel does not cover the face).
  Mobile pullback is `1.15` and the timeline shift is `0.1`.
- **Head follows the cursor.** The model has no separate eye meshes, so the whole head leans up to
  about 5 degrees, pivoting at the neck (`height * 0.32`), with the old eye-mesh code still
  dormant below it.
- **More works from GitHub.** Three sections now: Science & AI (CellScope, FastFind360, ARIA, Kasa,
  Myelin), Platforms (Campus Deal, DevFest Arena, PropaAI, MindBridge), Tools (Linksy, Clearport,
  GhostLink, Cryo-hypr). Each has a markdown detail page in `web/src/content/works/`.
- **Assets removed.** `blender/`, `web/public/images/`, `web/public/works/`,
  `tutor/stickers/`, `web/src/ui/ZooopLogo.tsx` and the old preview are gone.
- **Docs rewritten.** `README.md`, `NOTICE` and `CLAUDE.md` describe this build, not the original.
  `package.json` name is `adamu-portfolio`.
- Repo renamed to `adamu-portfolio`; `web/public/CNAME` is `adamu.me`.

## 8. Session log: 2026-12-14, life and interaction pass

The character no longer sits still. Everything below was checked in headless Chrome at 1600x900 and
390x844 (mobile), with no console errors.

- **Blinking.** The scan has no eye geometry, the eyes are painted into the base colour texture, so
  `scene/Eyes.tsx` sweeps a feathered, skin-tinted lid patch down each eye instead of rotating a
  ball. Eye centres, patch sizes and socket tints live in `data/faceAnchors.ts`, measured by
  raycasting the glb from a head-on camera. Re-measure them if the model is ever replaced, or the
  lids land off the eyes. `window.__eyeClose(1)` in DEV holds the lids shut for a screenshot.
- **Why not 3D eyeballs.** The opening is about 0.05 units wide on a nearly flat painted eye. A ball
  big enough to cover it bulges roughly 15 mm proud of the face and reaches the tinted lens; it read
  as broken. The swept patch keeps the scan's own look.
- **Idle motion.** The head adds micro-saccades (small snaps every 1 to 3.5 s) and a slow sway, and
  the bust breathes at 0.4% scale about the base. The cursor lean is softened to 0.07 / 0.038 rad.
- **Stickers.** Four taped notes in `ui/Stickers.tsx`, hero only, hidden under 880 px so they never
  crowd the About copy. Hovering or focusing one writes its centre to `store.gaze` and the head
  turns toward it; clicking opens the note.
- **Sparkle.** `scene/Sparkles.tsx` drifts 90 additive motes around the bust so the bloom pass
  catches them, and `ui/CursorSparkles.tsx` trails four-point star sparks under the pointer on the
  hero. Both stand down for `prefers-reduced-motion`.
- **Layer gotcha.** The sticker layer is fixed at `z-index: 11`, above `.content` (10), because the
  full-height hero box otherwise swallows the clicks. It keeps `pointer-events: none` and only the
  buttons opt back in.

## 9. Where to pick up next

Nothing is broken; this is polish and content the user still owes or may want.

- [ ] **Dates.** The four résumé periods still read `TBD ...`. Replace only the `TBD` part when the
      user sends start years. Nudge Innovation Hub is not listed yet (waiting on a start date).
- [ ] **Work links.** CellScope, FastFind360, ARIA, PropaAI, Campus Deal and MindBridge details have
      no live link yet. Add `link:` in the frontmatter and in `works.ts` when URLs exist.
- [ ] **Model follow-up.** `sudo3d.glb` at the repo root is the 37 MB original and stays gitignored.
      Re-run the glTF Transform command in `README.md` if it changes. If a future model has eye
      meshes, the tracking code re-activates by itself, but the lid anchors in `data/faceAnchors.ts`
      need re-measuring.
- [ ] **Blink feel.** The three timings at the top of `blinkAt()` in `scene/Eyes.tsx` were set from
      stills, not by watching it run. Check the cadence in a real browser before judging it.
- [ ] **Sticker copy.** Labels and notes live in `STICKERS` in `ui/Stickers.tsx`; edit there.
- [x] **Social share image.** `web/public/og.jpg` is a 1200x630 crop of the hero.
- [ ] **Deploy check.** The GitHub Pages workflow runs on push to `main`. Confirm the first deploy
      succeeds and that the custom domain `adamu.me` is set in the repo settings.
- [ ] **Verify on a real device.** Mobile pullback and the gallery takeover were checked in a
      390x844 emulation only.
- [ ] Optional: bring back a very light grain at low opacity if the flat gradient ever feels too
      clean.

Quick sanity commands:

```bash
cd web && npm run typecheck && npm run lint && npm run build
grep -rn "—" src/ ../docs ../README.md ../NOTICE | grep -v node_modules   # em dashes banned
grep -rP '[\x{4e00}-\x{9fff}]' src/ | head                              # should be empty
```

Screenshots from this pass: `/tmp/opencode/shots5/` (desktop) and `/tmp/opencode/m-*.png` (mobile).
They are temporary; regenerate with `/tmp/opencode/site_shots.py` and
`/tmp/opencode/mobile_shots.py` while the dev server runs on port 5175.
