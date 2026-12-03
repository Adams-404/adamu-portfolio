# Brief — the user's answers to `PERSONALIZE.md`

Verbatim record of what the user wants (received 2026-12-03), so any future agent can work
without re-asking. `PERSONALIZE.md` is the questionnaire; this is the answer sheet.

**One-line summary:** Muhammad Adamu Aliyu ("Adams", a.k.a. Sudo), engineer & computational
biologist in Gombe, Nigeria. Minimalist English site, green/cream look kept, 4 résumé entries,
2 works sections, 6 works, GitHub Pages on `adamu.me`.

## 1. Identity

- Full name: **Muhammad Adamu Aliyu**
- Display name: **Adams** (also known as **Sudo**)
- Pronouns: skip
- Role line: **Engineer & Computational Biologist**
- Based in: **Gombe, Nigeria**
- Public email: **muhammadadamualiyu33@gmail.com**
- Phone: none

## 2. Hero / About

- Title: **About Adams**
- Body (use as written, minimalist tone):
  > I run BIAS, a science and technology institute, and Evergreeners, accountability for
  > developers who want steady progress. I study biology and write code, and I build software and
  > computational tools that put the two together. Based in Gombe, Nigeria.
- Hero corner metadata: `Adams / Engineer & Computational Biologist`, `Portfolio ... 2026`,
  `Code · Biology · Build`, `Based in Gombe`
- **Copy rules:** no em dashes (use "..."), no "full-stack", no "founder" wording, no
  slogan-style or AI-sounding phrasing.

## 3. Résumé / timeline — **4 entries**

`FOCUS_POINTS` must contain exactly 4 names (`focus-1 … focus-4`).

| # | Period | Place | Role | Bullets | Link |
| --- | --- | --- | --- | --- | --- |
| 1 | TBD – Present | BIAS (Basira Institute for Advanced Science) | Director | Science and technology institute with three divisions: BIAS Labs, BIAS Studio, BIAS AI | https://bias.science |
| 2 | TBD – Present | Evergreeners | Creator | Accountability community and academy for developers who want steady progress | https://evergreeners.dev |
| 3 | TBD – July 2026 | Propabridge | Fullstack and AI Engineer | Built PropaAI, a WhatsApp-based real estate AI agent for Abuja | none |
| 4 | TBD – November 2026 | Gombe State University | B.Sc. Biological Science and Computer Science | Graduated Nov 2026; largely self-taught in computer science alongside the degree | none |

- No logo images.
- Dates marked TBD: **render the labels as written** ("TBD – Present", "TBD – July 2026"), never
  invent years. When the user sends start years, replace only that part.
- Not listed yet: Nudge Innovation Hub (waiting on a start date).
- Projects / awards / skills row / clients: skip for now.

## 4. Social links

Keep (draw simple icons in the style of the originals):

- GitHub: https://github.com/Adams-404
- LinkedIn: https://www.linkedin.com/in/mohammed-aliyu-853a7a254
- X: https://x.com/_Adam_Alee
- Instagram: https://instagram.com/_adam_alee
- Personal site: https://adamu.me

Remove: Douyin, Bilibili, Xiaohongshu. Also linkable: bias.science, evergreeners.dev.
Contact = mailto + social links.

## 5. Works — **2 sections, 6 items**, keep the horizontal scroll takeover

**01 Science & AI** — tagline: *Software that works on real data* — cover: none (placeholder)

| Work | One-liner | Link |
| --- | --- | --- |
| CellScope | AI computer vision app that detects cells in microscopy images | TBD |
| FastFind360 | Satellite and AI property intelligence system | TBD |
| ARIA | Personal agentic assistant that lives in WhatsApp | TBD |

**02 Platforms** — tagline: *Products people use* — cover: none (placeholder)

| Work | One-liner | Link |
| --- | --- | --- |
| Campus Deal | Platform for campus commerce, built as a Flutter and React monorepo and submitted to innovation fairs | TBD |
| DevFest Arena | Live multiplayer game | https://devfest-arena.vercel.app |
| PropaAI | WhatsApp real estate AI agent for Abuja, built at Propabridge | none |

- All media: none yet (use the gradient placeholder; drop the cover images).
- Descriptions: expand the one-liners into short blurbs.

## 6. 3D model

- `sudo3d.glb` (repo root, 37 MB) — user does not know its internals; **inspect and do the
  standard, recommended, optimised thing.**
- Inspected: static mesh only (no camera, no animation, no focus anchors, no eyes) →
  **path (b)**: rework the scene so the camera does not depend on the baked animation.
- Optimise: **yes** (Draco and textures).
- Eye-follow: drop it if there are no eyes (dormant code path is fine).
- Keep any stickers/textures if present.
- Blender source: unknown; not available, so do not rewrite the model.

## 7. Look & feel

- Keep the green/cream palette, warm filmic mood, current fonts (Cormorant Upright + Mansalva),
  motion, hero decorative frame and corner marks, film grain.

## 8. Branding & metadata

- Tab title: **Adams | Engineer & Computational Biologist**
- Meta description: *Portfolio of Adams (Muhammad Adamu Aliyu), an engineer and computational
  biologist in Gombe, Nigeria, building software and computational tools across biology and tech.*
- Favicon: generate a simple **"A"** monogram.
- Social share image: generate one from the site.
- Preview screenshot: replace once content is in.

## 9. Previous owner's items — remove or replace **everything**

`me.glb` (replaced by the user's model), `sen.blend`, `bp.png`, `hotsar.jpg`, `buzyzheng.png`,
`works/covers/*.jpg`, the ZOOOP logo and résumé link (`ZooopLogo.tsx`), `tutor/stickers/`, and
the Bilibili video links in `tutor/`.

## 10. Deploy & domain

- Repo: rename to **`adamu-portfolio`**
- Hosting: **GitHub Pages** (workflow already present)
- Custom domain: **adamu.me** (needs `web/public/CNAME` containing `adamu.me`)
- Analytics: none

## 11. Legal & credits

- Keep the MIT license.
- `NOTICE` owner name: **Muhammad Adamu Aliyu**.
- Keep Cormorant Upright, Mansalva and `env.hdr`.
- Nothing in the content belongs to anyone else.
