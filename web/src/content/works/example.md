---
title: Example Work
banner: /works/example/banner.jpg
year: 2026
role: Design / Development
tags: [Interactive, Sample tag]
link: https://example.com
---

> **This is a work-detail template.** Copy it to `src/content/works/<slug>.md` where
> `<slug>` matches the `slug` of a work item in `src/data/works.ts`; opening that work then
> renders the full detail. Otherwise the detail page shows the shared placeholder. This
> file's slug is `example`, which matches no work, so it never appears online — it is only
> a reference.

## Subheading

The body supports standard Markdown: **bold**, *italic*, [links](https://example.com), and lists:

- Point one
- Point two
- Point three

## Images and video

Put media under `public/works/<slug>/` and reference it with `/works/...` absolute paths
(`public/works/` is gitignored by default, see `.gitignore`):

![Sample image](/works/example/1.jpg)

<video src="/works/example/demo.mp4" autoplay muted loop playsinline></video>

---

Available frontmatter fields (all optional):

| Field | Meaning |
| --- | --- |
| `title` | Detail title (defaults to the work name in works.ts) |
| `banner` | Top banner image path (defaults to a gradient placeholder) |
| `year` | Year |
| `role` | Role / contribution |
| `tags` | Tag array, e.g. `[Interactive, Tiger Roar]` |
| `link` | External link, rendered as the "Visit site" button |
