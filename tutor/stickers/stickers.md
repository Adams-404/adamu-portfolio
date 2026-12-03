# AI sticker packs (beginner-friendly)

**Give an AI a theme and it produces a whole set of transparent stickers** — auto-matted, cut into
individual images, saved to your desktop. The finished transparent images (PNG / WebP) go anywhere:
3D scenes, web pages, chat stickers, print.

The core is an instruction file written for the AI: [`sticker-skill/SKILL.md`](sticker-skill/SKILL.md).
**You just say what you want; the AI follows it.**

---

## How to use it

Open your AI assistant (e.g. Claude Code) and say:

> Follow `tutor/stickers/sticker-skill/SKILL.md` and make me a **programmer careers** sticker pack, 16 stickers.

That's it. Installing dependencies, writing the prompt, generating, matting, slicing, saving —
**the AI handles all of it** and asks you when something is missing. Along the way it confirms:
**how many** (1 / 4 / 9 / 16), the **theme**, the **style**, and **where to save** (defaults to the
desktop).

> **The one thing you must do yourself:** give it an image-generation API key (it's your own account
> key and spends a little credit, so the AI can't create it for you). On the first run the AI walks
> you through getting one at [zooop.ai](https://zooop.ai/user#apiKeys) and setting it up — a few
> minutes, once.

---

## Afterwards

- The result is in the desktop folder `theme-stickers/`, one transparent image per sticker.
- The same folder has a `contact.png` contact sheet — glance at it to check the **text isn't
  misspelled or blurry**.
- If one sticker is off, tell the AI "redo sticker 3" and it redoes only that one.

---

## FAQ

- **It says it can't generate images?** → Usually the key isn't configured yet; follow the AI's prompts.
- **Blurry text / messy matting?** → Tell the AI which one is wrong; it will redo it or adjust the settings and re-slice.
- **Want the full details?** → See [`sticker-skill/SKILL.md`](sticker-skill/SKILL.md).
