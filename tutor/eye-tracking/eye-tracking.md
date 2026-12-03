# Eye tracking: make the model's eyes follow the cursor

> Goal: understand how "the character's eyes follow the mouse" works in this 3D résumé,
> and how to bring the eyes to life with your own model.

---

## 📺 Watch the video first

The whole process is clearest on video — watch it while following the notes below.

👉 **[Watch the video walkthrough](https://www.bilibili.com/video/BV1jF3U6oEEW/)**

---

## The principle in one sentence

The scene code finds the eyes in the model **by name**: **as long as a mesh's name contains
`eye`**, it is treated as an eyeball and the "eyes follow the cursor" behaviour is applied
automatically. Without `eye` in the name the effect simply doesn't apply (everything else works
as usual).

> See the "Making it yours after a fork" section of [`CLAUDE.md`](../../CLAUDE.md) for the matching notes.

---

## With your own model

1. In your modelling software, name the meshes that act as eyes **with `eye`** in them
   (e.g. `eye` / `eyes` / `eye_L`).
2. Export `me.glb` as usual and replace
   [`web/public/models/me.glb`](../../web/public/models/me.glb).
3. Run `cd web && npm run dev` and move the mouse to see whether the eyes follow.

---

## FAQ

- **The eyes don't move?** → Check that the mesh name really contains `eye`, and that it wasn't
  renamed or merged on export.
- **Want to change the range or speed of the follow?** → Every scene parameter is a plain constant
  at the top of [`web/src/scene/Scene.tsx`](../../web/src/scene/Scene.tsx) (see CLAUDE.md's "Scene
  parameters"); edit it there, or simply ask an AI assistant to tune it for you.
