<h1 align="center">Adams ... 3D Résumé</h1>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-blue.svg?style=flat" alt="License MIT"></a>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white" alt="React 18">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/three.js-r169-000000?style=flat&logo=three.js&logoColor=white" alt="three.js r169">
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite&logoColor=white" alt="Vite 5">
</p>

<p align="center"><b>Scrolling is the camera move. A résumé that lives inside a 3D scene.</b></p>

<p align="center">
  <img src="docs/preview.jpg" alt="The 3D résumé hero: a scroll-driven character model behind the About copy" width="820">
</p>

The personal site of **Muhammad Adamu Aliyu** (Adams), engineer and computational
biologist in Gombe, Nigeria. One fixed 3D portrait sits behind scrollable HTML: About, then a
four-entry résumé, then a horizontal works gallery. The camera is procedural, derived from the
model's bounding box, so the scroll position pulls the framing from a wide hero to each timeline
entry and finally to the works panel.

It is a pure front-end SPA: React Three Fiber, TypeScript and Vite. `npm run build` produces a
static `dist/` that runs on any host.

Live: **[adamu.me](https://adamu.me)**

## Quick Start

The app lives under [`web/`](web). Every code and asset path below is relative to `web/`, and
npm commands run inside `web/`.

```bash
cd web
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # typecheck + bundle, output to dist/
npm run preview    # preview the build output
npm run typecheck  # tsc -b
npm run lint       # ESLint
```

Requirements: Node.js 20+. No backend, database or API keys.

## What Is Here

- Four résumé entries (BIAS, Evergreeners, Propabridge, Gombe State University), each with a
  camera stop
- Works gallery in three sections with markdown-authored detail pages
- Social links: GitHub, LinkedIn, X, Instagram, email
- A single static glb, 1.3 MB after optimisation, loaded once
- Procedural camera, so no baked animation clip is needed
- Head follows the cursor a few degrees, since the model has no separate eye meshes
- Green and cream palette, warm filmic light, no grain overlay

## Structure

```
web/
  src/
    App.tsx              canvas + scroll content, hero copy, overlays
    main.tsx             entry
    store.ts             small interaction store (zustand)
    data/
      works.ts           works sections and work list
      workDocs.ts        build-time inlining of content/works/*.md
      focusPoints.ts     camera stop names, shared by Scene and Resume
    content/works/       one markdown file per work
    scene/
      Scene.tsx          model, procedural camera, lighting, post-processing
      Env.tsx            env.hdr environment lighting
    ui/
      Resume.tsx         timeline and personal data
      Works.tsx          gallery and detail modal
      SocialIcons.tsx    drawn icons
      LoadingScreen.tsx
  public/
    models/me.glb        the optimised portrait
    textures/env.hdr     image-based lighting
    fonts/               local display faces
    favicon.svg          A monogram
    CNAME                adamu.me
  scripts/compress-media.sh
```

## Content

| What | Where |
| --- | --- |
| Hero copy | `COPY` in `src/App.tsx` |
| Corner metadata (name, role, year, location) | the `hero-meta` block in `src/App.tsx` |
| Page title and meta | `web/index.html` |
| Résumé entries and social links | `src/ui/Resume.tsx` |
| Works sections and items | `src/data/works.ts` |
| A work's detail body | `src/content/works/<slug>.md` |
| Camera framing per stop | `HERO_STOP`, `NODE_STOPS` and `WORKS_STOP` in `src/scene/Scene.tsx` |

The number of camera stops follows `FOCUS_POINTS` in `src/data/focusPoints.ts`. Keep it in sync
with the entries in `Resume.tsx`.

## The Model and the Camera

`web/public/models/me.glb` is a single static mesh: one node, one mesh, no cameras, no
animations, no skin, no separate eye meshes. It is a bust, 0.85 units tall with its base at
`y = 0`, facing `+Z`. Three 4K PNG textures made the original 37 MB, so it was rebuilt with
[glTF Transform](https://gltf-transform.dev/):

```bash
npx @gltf-transform/cli optimize sudo3d.glb out.glb \
  --compress quantize --texture-compress webp --texture-size 2048 --simplify false
```

That brings it to 1.3 MB. Textures dominate the download, so quantisation plus WebP does the
work; no Draco or meshopt decoder is wired up.

Because the file has no baked camera, `Scene.tsx` computes the shots. The model is measured once
on load (bounding box, height, centre), and each stop is expressed relative to that height:
azimuth, elevation, distance in model heights, a sideways look offset and a look height. The
scroll position `p` runs from `-1` at the hero through the four stops to the works section, and
each value is damped before it reaches the camera. Mobile adds a pullback and a small sideways
shift so the portrait stays clear of the text.

Post-processing is depth of field, bloom and SMAA. The depth of field is deliberately shallow on
the face and wide elsewhere, which keeps the portrait sharp at every stop.

## Deploy

```bash
cd web
npm run build      # -> dist/
```

`vite.config.ts` sets `base: './'`, so the output uses relative paths and can live in any
subdirectory. `.github/workflows/deploy.yml` builds `web/` and publishes it to GitHub Pages on
every push to `main`. `web/public/CNAME` points the site at `adamu.me`.

## Docs

- [`docs/BRIEF.md`](docs/BRIEF.md): the content brief this build follows
- [`docs/FINDINGS.md`](docs/FINDINGS.md): model inspection, codebase notes and web research
- [`PERSONALIZE.md`](PERSONALIZE.md): the original questionnaire, kept as a record
- [`CLAUDE.md`](CLAUDE.md) / [`AGENTS.md`](AGENTS.md): conventions for AI coding assistants

## Tech

React 18, TypeScript, @react-three/fiber, @react-three/drei, @react-three/postprocessing, three,
framer-motion, zustand, Vite.

## License

Code is [MIT](LICENSE). Personal content (name, likeness, résumé, work write-ups, social links,
portrait) is not covered by MIT; see [`NOTICE`](NOTICE). Third-party assets such as the HDR
environment keep their own licenses.
