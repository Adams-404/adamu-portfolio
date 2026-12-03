# PERSONALIZE.md — everything I need from you to make this yours

This project was downloaded from someone else's portfolio, so right now the name, face, résumé,
works and branding are all theirs. Fill in whatever you can below (short answers are fine — "skip"
or "you decide" works too), send it back, and I'll swap everything over.

**How to use this file:** answer inline under each question. Leave `TBD` for anything you'll send
later. Priorities are marked:

- 🔴 **Must have** — the site looks wrong / dishonest without it
- 🟡 **Should have** — affects polish and identity
- ⚪ **Nice to have** — optional extras

---

## 0. What I already changed (for context)

So you know what's done and what's still the previous owner's:

- ✅ Removed the Chinese/English toggle and every Chinese string in the app; the UI is English-only
  (comments, docs, tutorials, config included).
- ✅ Translated the README and all tutorials to English and renamed their folders
  (`tutor/deploy`, `tutor/intro3d-model`, `tutor/eye-tracking`, `tutor/stickers`).
- ✅ Removed the Chinese web font from `index.html`; page language is now `en`.
- ✅ Git initialised and a public GitHub repo created (nothing pushed yet).
- ❌ **Still the original author's:** name, résumé, works, social links, images, 3D model,
  Blender file, preview screenshot, ZOOOP branding, tutorial video links.

---

## 1. Identity 🔴

| Question | Your answer |
| --- | --- |
| Full name (as it should appear) | |
| Preferred display name / nickname on the site | |
| Pronouns (optional) | |
| One-line role/title (e.g. "Creative Technologist") | |
| Where you're based (city, country) | |
| Email you want public (or "none") | |
| Phone (only if you want it public — usually skip) | |

## 2. Hero / About section 🔴

This is the first screen. Currently it says "About Sen" plus one paragraph about being a creative
technologist.

1. **Title** for the About block (e.g. "About Adam", "Hi, I'm Adam"):
2. **Body copy** — 1 to 3 short paragraphs. What do you do, what are you into, what are you
   looking for? Write it yourself if you can; otherwise tell me in bullets and I'll draft it for
   you to approve:
3. **Tone** — formal / casual / playful / minimalist? (helps me polish the copy)
4. **Hero corner metadata** (the small text in the four corners of the hero). Current values are
   `Sen Zheng / Creative Technologist`, `Portfolio — 2026`, `Code · Art · Play`, `Based in Shenzhen`.
   Give me four replacements (name/role, year-label, motto, location):

## 3. Résumé / timeline 🔴

The timeline has one entry per "camera stop". **How many entries you want directly changes the 3D
model requirements** (see §6) — so tell me the count first.

**How many timeline entries do you want?** ______ (currently 5)

Then fill in one block per entry. Copy the block as many times as needed.

```text
Entry 1
  Period:        (e.g. 2019 – 2023)
  Place:         (school / company / "Freelance" / "Content Creator")
  Role:          (e.g. B.S. in Computer Science, Founder, Designer)
  Logo image:    (send a file, or say "none")
  Bullet points: (0–3 lines: what you did, team size, clients, numbers)
  Link:          (optional)
```

```text
Entry 2
  Period:
  Place:
  Role:
  Logo image:
  Bullet points:
  Link:
```

```text
Entry 3
  Period:
  Place:
  Role:
  Logo image:
  Bullet points:
  Link:
```

```text
Entry 4
  Period:
  Place:
  Role:
  Logo image:
  Bullet points:
  Link:
```

```text
Entry 5 (delete if not needed)
  Period:
  Place:
  Role:
  Logo image:
  Bullet points:
  Link:
```

Additional résumé questions:

- 🟡 **Projects / side projects** you want listed separately from jobs? (name, one line, link)
- 🟡 **Awards or press** to mention? (name, year, link)
- 🟡 **Skills / tech stack** — do you want a skills row on the résumé? Which ones?
- 🟡 **Clients/brands** you've worked with (only if you have permission to name them)

## 4. Social links 🔴

The current build links to Douyin, Bilibili and Xiaohongshu. Tell me which to keep, remove, or add.
Tick what you use and paste the URL/handle:

| Platform | Keep? | Your URL or handle |
| --- | --- | --- |
| GitHub | | |
| LinkedIn | | |
| X / Twitter | | |
| Instagram | | |
| YouTube | | |
| Dribbble / Behance | | |
| Douyin | | |
| Bilibili | | |
| Xiaohongshu | | |
| Personal site / blog | | |
| Other | | |

> Icons exist today only for Douyin / Bilibili / Xiaohongshu. For GitHub, LinkedIn, X, etc. I'll draw
> matching simple icons in the same style unless you'd rather I drop the icon row entirely.

## 5. Works / portfolio section 🟡

The gallery currently has 4 sections (Advertising, Content Creator, Products, Side Projects) with
placeholder details. Tell me the structure you want.

**5a. Sections** — how many and what are they called? (any number; currently 4)

| # | Section title | One-line tagline | Cover image (file or "none") |
| --- | --- | --- | --- |
| 01 | | | |
| 02 | | | |
| 03 | | | |
| 04 | | | |

**5b. Items per section** — for each work you want listed:

```text
Section:        (which of the above)
Name:           (the work title)
Meta:           (optional right-hand note, e.g. "2024", "Client: X", "React app")
Tags:           (optional chips, e.g. "Award winner", "Open source")
Link:           (optional, opens in a new tab)
Media:          (cover image / video file, or "none yet")
Description:    (a few sentences, or "write one from these bullets: …")
```

Repeat for each work. If you'd rather start with fewer, say how many and I'll scaffold them.

**5c.** Do you want the works gallery to keep the horizontal scroll takeover, or would you prefer a
simpler vertical grid? (current: horizontal, driven by vertical scroll) — **keep / change**

## 6. Your 3D model (`sudo3d.glb`) 🔴

You said you have your own glb at the repo root. This is the biggest unknown, because the code finds
things in the model **by object name** and expects a specific camera animation. Right now
`sudo3d.glb` is **not** used by the site — the old character `me.glb` still is.

What I need to know (I can inspect the file for some of this once you confirm it's final):

1. 🔴 **Is `sudo3d.glb` final?** (the 37 MB file at the repo root) — **yes / not yet / replace it**
2. 🔴 **Does it contain a camera** (a `Camera` object) with an animation clip that moves the camera?
3. 🔴 **Does it have focus anchors** — empty objects named `focus-0` (or `focus-start`), `focus-1`
   … `focus-N`, and optionally `focus-works`?
4. 🔴 **How many timeline stops** does the camera animation have? (must match the résumé entry
   count in §3)
5. 🟡 **Do the eyes have a name containing `eye`** (e.g. `eye1`, `eye_L`)? If not, I'll drop the
   eye-follow effect or you can rename them in Blender.
6. 🟡 **Does the model use sticker images or other textures** you want kept? (the current one has
   sticker materials)
7. 🟡 **Do you have the Blender source** (`.blend`) for it, so future edits are possible? Where is it?
8. ⚪ **37 MB is heavy** for a web page. May I optimise it (compress textures / Draco) before
   shipping? — **yes / no / ask me first**

If the glb turns out *not* to have a camera animation or focus anchors, there are two paths:
(a) export a proper one from [intro3d.com](https://intro3d.com) (there's a tutorial in
`tutor/intro3d-model/`), or (b) I rework the scene so the camera doesn't depend on the model's baked
animation. Tell me which you'd prefer if it comes to that.

## 7. Look & feel 🟡

Everything is a plain constant in `web/src/scene/Scene.tsx` and `web/src/styles.css`, so this is easy
to change. Current mood: soft green gradient, warm light, film grain, shallow depth of field.

- 🟡 **Colours** — keep the green/cream palette, or give me: background top colour, bottom colour,
  accent colour, text colour. (or a reference site / image)
- 🟡 **Mood** — warm & filmic / clean & corporate / dark & neon / playful / other?
- 🟡 **Fonts** — the project ships Cormorant Upright (serif, headings) + Mansalva (handwritten) +
  system sans. Keep, or do you have fonts you like? (must be free/OFL or self-hosted)
- ⚪ **Motion intensity** — the camera parallax, eye tracking, grain and bloom can all be dialled up
  or down. Any preference?
- ⚪ **The hero decorative frame and corner marks** ("+" marks, corner metadata) — keep or remove?
- ⚪ **Film grain overlay** — keep or drop? (some people find it noisy)

## 8. Branding & metadata 🟡

- 🟡 **Browser tab title** (currently "About Sen"):
- 🟡 **Meta description** for search/social sharing (currently a placeholder about a creative
  technologist):
- 🟡 **Favicon** — do you have one? (send a square PNG/SVG, or I'll generate a simple monogram)
- ⚪ **Social share image** (1200×630) — send one, or I'll make one from the site
- ⚪ **Preview screenshot** — `docs/preview.jpg` still shows the original author's site; I'll
  replace it once the new content is in (no action needed from you)

## 9. Things that belong to the previous owner 🔴

Tell me what to do with each:

| Item | What it is | Your call (keep / remove / replace) |
| --- | --- | --- |
| `web/public/models/me.glb` | The original 3D character | |
| `blender/sen.blend` | The original Blender source | |
| `web/public/images/bp.png` | "Bad Printer Studio" logo | |
| `web/public/images/hotsar.jpg` | "HOTSAR Studio" logo | |
| `web/public/images/buzyzheng.png` | Original creator avatar | |
| `web/public/works/covers/*.jpg` | 4 section cover images | |
| ZOOOP logo + link (`ZooopLogo.tsx`, résumé entry) | Previous owner's product branding | |
| `tutor/stickers/` | AI sticker-pack tutorial (depends on the ZOOOP service) | |
| Bilibili video links in `tutor/` | Video walkthroughs recorded by the previous owner | |

## 10. Deploy & domain ⚪

- ⚪ **Repo name** — I created it as `sudo-3d-resume`. Rename it? (suggested name:)
- ⚪ **Hosting** — GitHub Pages (already wired up) or Cloudflare Pages? Either works.
- ⚪ **Custom domain?** If yes, which? (e.g. `adam.dev`)
- ⚪ **Analytics?** (Plausible / Umami / Google Analytics / none) — keep in mind it must be GDPR-friendly
- ⚪ **Contact method** — mailto link, a contact form, or just social links?

## 11. Legal & credits ⚪

- ⚪ Keep the MIT license on the code? (recommended if the repo is public)
- ⚪ `NOTICE` should credit **you** as the new owner of the personal content — confirm the name to use:
- ⚪ The bundled fonts (Cormorant Upright, Mansalva) and `env.hdr` are third-party. Keep them, or
  replace with your own?
- ⚪ Any content you're sending that isn't yours (client work, someone else's photos)? Tell me so I
  add credit or leave it out.

---

## 12. Quick answers (if you're short on time)

If you only answer this block, I can still make big progress:

1. Name + one-line role:
2. Location:
3. Hero paragraph (or "draft it for me" + 3 bullets about you):
4. How many résumé entries, and the period/place/role of each:
5. Social links to show:
6. Is `sudo3d.glb` final and does it have a camera animation + `focus-*` anchors? (y/n/don't know)
7. Keep the green/cream look? (y/n, or your colours)
8. Remove the previous owner's branding everywhere? (y/n)

---

### Notes for me (the assistant) — not for you to answer

- Binary leftovers that still contain the original author's content: `blender/sen.blend`,
  `web/public/models/me.glb`, `docs/preview.jpg`, `web/public/images/*`, `web/public/works/covers/*`.
- `web/public/models/me.glb` contains material/image names in Chinese ("贴纸1", "贴纸2") inside the
  binary; harmless (nothing looks them up by name) and disappears when the model is replaced.
- `/sudo3d.glb` is gitignored at the repo root for now (37 MB binary); decide whether to ship it
  directly, optimise it, or host it separately.
- After content changes, keep `FOCUS_POINTS` (`web/src/data/focusPoints.ts`) in sync with the number
  of résumé entries, or the camera stops desync from the timeline.
