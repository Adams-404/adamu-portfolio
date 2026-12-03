# Process your model with intro3d: export your `me.glb` visually (no Blender)

> Goal: without opening Blender, arrange the model and camera in the **intro3d** editor in
> your browser and export the `me.glb` this 3D résumé needs, then drop it into your fork.

---

## 📺 Watch the video first

👉 **[Watch the video walkthrough](https://www.bilibili.com/video/BV1oF3U6oELF/)**

---

## What this is about (one-minute overview)

The 3D background of this résumé is really a `me.glb` carrying a **camera animation** and several
**focus anchors** (originally authored in Blender — see "Making it yours after a fork" in
[`CLAUDE.md`](../../CLAUDE.md)). **intro3d** turns that into a visual workflow on the web: you place
the model, frame the camera for each timeline node, and it bakes the camera animation and focus
anchors to this project's spec, exporting a ready-to-use `me.glb`.

---

## Two things to do after exporting

1. **Swap the model file**: put the exported `me.glb` at
   [`web/public/models/me.glb`](../../web/public/models/me.glb) (overwriting the old one).
2. **Align the focus list**: intro3d gives you a `FOCUS_POINTS` array on export. Paste it into
   [`web/src/data/focusPoints.ts`](../../web/src/data/focusPoints.ts), and make the number of
   entries in [`web/src/ui/Resume.tsx`](../../web/src/ui/Resume.tsx) match it — the node count is
   dynamic, so both sides must agree (see CLAUDE.md).

Then run `cd web && npm run dev` to see the result.

---

## FAQ

- **The model shows but nodes / camera are out of sync?** → Most likely the `focusPoints.ts` list
  and the `Resume.tsx` entry count don't match; they must be equal.
- **Want to fine-tune the camera / lighting / depth of field?** → All scene parameters are the
  constants at the top of [`web/src/scene/Scene.tsx`](../../web/src/scene/Scene.tsx).
