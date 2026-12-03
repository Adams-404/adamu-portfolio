---
name: sticker-pack
description: |
  Batch-generate an AI "sticker sheet" pack: call the ZOOOP platform's GPT Image 2 for one
  N-cell sticker sheet, then auto-matte + slice by grid + save to a folder / desktop. Use when
  the user wants stickers, emoji packs, a sticker pack, die-cut stickers, or a themed set
  (careers / hobbies / zodiac / pets / moods…) in a consistent style. Generate an AI die-cut
  sticker pack (1 / 4 / 9 / 16 stickers) via ZOOOP GPT Image 2, then auto matte + slice + save
  to a folder / Desktop.
---

# AI grid sticker-pack production

The flow in one line: **ask how many → generate one grid sheet (AI) → auto matte + slice → save → verify cell by cell**.

> This is one of the do-it-yourself tutorials for the 3D résumé project. It is general-purpose:
> the transparent stickers (WebP/PNG) it produces work anywhere — 3D scene decals, web pages,
> chat stickers, printed die-cut stickers. It is not tied to this repo's 3D résumé.

## What this SKILL does / doesn't do

- ✅ Turns a one-line theme into a consistently styled transparent sticker set: write the prompt → generate → matte → slice → save.
- ✅ Supports **1 / 4 / 9 / 16 stickers**, corresponding to **single / 2×2 / 3×3 / 4×4** grids.
- ✅ Automatically mattes the background, slices the grid into individual transparent images, saves them to the folder the user chooses (desktop by default), and produces a contact sheet for verification.
- ❌ No asset library / database / CDN uploads — it only produces local transparent image files; how to use them afterwards is up to the user.

## Dependencies (install these two first)

### 1. The official ZOOOP skill + API key

Image generation goes through **ZOOOP** (an aggregation platform for AI image/video/audio generation, including GPT Image 2 and others).

**Official skill (bring it to your agent)**: <https://github.com/zooopai/skill-zooop>

```bash
# Any agent (recommended)
npx skills add zooopai/skill-zooop
# Or Claude Code natively
claude install github:zooopai/skill-zooop
# Installs to ~/.claude/skills/zooop/ and auto-loads when ZOOOP / image generation comes up
```

Single-file reference (fetch it instead of cloning):
<https://raw.githubusercontent.com/zooopai/skill-zooop/main/SKILL.md>
· llms.txt: <https://api.zooop.ai/llms.txt>

**If the user doesn't have an API key yet (`$ZOOOP_API_KEY` is empty), walk them through creating one:**

1. Get a token: open <https://zooop.ai/user#apiKeys> → **Create token** → pick a project
   (fixed once created; all tasks/uploads afterwards belong to it) → **set a daily quota cap** (to
   avoid runaway spend) → copy `zpk_live_…` (**shown only once**). Team credits are created by the
   team owner/admin on the team's API Keys page, and work exactly the same way.
2. Set the environment variable in a terminal:
   - macOS / Linux / WSL / Git Bash:
     ```bash
     echo 'export ZOOOP_API_KEY=zpk_live_…' >> ~/.zshrc && source ~/.zshrc
     ```
   - Windows PowerShell:
     ```powershell
     [Environment]::SetEnvironmentVariable('ZOOOP_API_KEY','zpk_live_…','User')
     ```
   - Windows cmd: `setx ZOOOP_API_KEY "zpk_live_…"`
3. **Restart the agent** so it inherits the new environment variable.

Once set, `GET /v1/me` shows the current wallet and balance; before generating, `POST /v1/quote` returns exact credits/ETA.

### 2. Python + Pillow (for the slicing script)

Matting/slicing uses [`scripts/slice_sheet.py`](scripts/slice_sheet.py) in this folder; it only needs Pillow:

```bash
python3 -m pip install --upgrade Pillow
```

## Interaction flow (follow this order)

### Step 0 · Ask the user "how many" first

**You must ask** (unless the user already said): **1 / 4 / 9 / 16** stickers? The count determines the grid and the prompt template:

| Count | Grid | `slice_sheet.py --grid` | Prompt template |
| ----- | ---- | ----------------------- | --------------- |
| 1     | single | `1`                   | the "single" template |
| 4     | 2×2  | `2`                     | the "grid" template (2 rows) |
| 9     | 3×3  | `3`                     | the "grid" template (3 rows) |
| 16    | 4×4  | `4`                     | the "grid" template (4 rows) |

Also confirm: the **theme** (e.g. "programmer careers", "shiba-inu moods", "the twelve zodiac signs"), the **style** (see "Style library" below; defaults to "retro pop"), and **where to save** (defaults to `~/Desktop/<theme>-stickers/`).

### Step 1 · Write the prompt

One grid sheet = a **solid magenta background `#FF00FF`** (clean and easy to matte) + N die-cut stickers + a 1–3 word punchline on each. Each sticker = one **anthropomorphised object** (with a face / mood / action) + an all-caps bold phrase (arced or stacked).

**Grid template (4/9/16 stickers)** — fill in `{N}` `{R}` `{C}` `{style block}` and each cell's description:

```
A sticker sheet of {N} die-cut stickers arranged in a perfect {R}x{C} grid with
even gaps, on a solid uniform magenta background (#FF00FF). {style block}
All words must be spelled EXACTLY as given, in chunky bold uppercase letters.

Grid order, strictly row by row, left to right:
Row 1: <cell 1 description>, text "<phrase 1>"; <cell 2 description>, text "<phrase 2>"; …
Row 2: …
(write as many rows as needed, {C} per row)

Stickers must not overlap or touch each other, all fully inside the canvas with
clear margins. No watermark, no grid lines, no extra text beyond the given words.
```

**Single template (1 sticker)** — no grid:

```
A single die-cut sticker on a solid uniform magenta background (#FF00FF). {style block}
The sticker: <description>, with chunky bold uppercase text "<phrase>" spelled EXACTLY as
given. Thick white die-cut border, centered, clear margins, no watermark.
```

Key points:
- **The phrase needs a punchline** (SHIP IT / CHEF'S KISS / TO THE MOON), not explanatory prose.
- **Write the text literally** and stress `spelled EXACTLY` — AI text generation fails sometimes, and missing words (e.g. only half a phrase) count as a failure too.
- **Vary the badge shape** between cells (circle / starburst / rounded rectangle / pennant flag / organic blob), not all rounded rectangles.
- See the editable example in [`examples/prompt-career-retro.txt`](examples/prompt-career-retro.txt)
  (16 careers · retro pop) plus the matching [`examples/names.txt`](examples/names.txt).

### Step 2 · Generate the grid sheet (ZOOOP · GPT Image 2)

If the official zooop skill is installed, use its scripts; otherwise plain `curl` works.

**A. Find the GPT Image 2 model id** (interfaceId + versionId):

```bash
curl -fsS "https://api.zooop.ai/v1/models?type=image&subtype=default" \
  -H "Authorization: Bearer $ZOOOP_API_KEY"
# In the response, match name "GPT Image 2", take its interfaceId and one versions[].versionId (e.g. standard)
# Also read the model's params[] to confirm the exact field names and allowed values for quality/size/aspect_ratio/resolution
```

**B. Assemble the request body and submit** (stickers contain text → use **Medium** `quality`; `low`
often blurs the letters. If letters are still blurry, try `High`. At 1:1 the resolution caps at `2k`;
4k exceeds the model's pixel limit and fails outright):

```jsonc
{
  "interfaceId": "<interfaceId from the previous step>",
  "versionId":   "<versionId from the previous step, e.g. standard>",
  "params": {
    "prompt":       "<the prompt written in step 1>",
    "aspect_ratio": "1:1",
    "resolution":   "2k",
    "quality":      "Medium"   // use the exact casing from the model's params[].options
  }
}
```

With the official skill's scripts (in `~/.claude/skills/zooop/`):

```bash
cd ~/.claude/skills/zooop
bash scripts/quote.sh  <interfaceId> <versionId> "$BODY"   # optional: exact credits/ETA first
bash scripts/submit.sh <interfaceId> <versionId> "$BODY"   # → taskId
bash scripts/poll.sh   <taskId>                            # → outputs[0].url
```

`$BODY` can be built like this (read the prompt from a file to avoid escaping hell):

```bash
BODY=$(python3 -c "import json,sys;print(json.dumps({'interfaceId':sys.argv[1],'versionId':sys.argv[2],'params':{'prompt':open(sys.argv[3]).read(),'aspect_ratio':'1:1','resolution':'2k','quality':'Medium'}}))" \
  "<interfaceId>" "<versionId>" "examples/prompt-career-retro.txt")
```

The plain-curl equivalent: `POST /v1/tasks` to submit, `GET /v1/tasks/{id}` to poll (see the official SKILL.md).

### Step 3 · Download the sheet

```bash
curl -fsSL "<outputs[0].url from polling>" -o sheet.png
```

### Step 4 · Auto matte + slice by grid + save

One command handles matting, slicing the grid into individual transparent images, resizing, saving, and producing the contact sheet:

```bash
python3 scripts/slice_sheet.py sheet.png \
  --grid <1|2|3|4> \
  --out  "$HOME/Desktop/<theme>-stickers" \
  --contact "$HOME/Desktop/<theme>-stickers/contact.png" \
  [--names examples/names.txt]     # optional: one name per line (row-major order), used as output filenames
```

- `--grid` uses the value from the **step 0 table** (4 stickers = 2, 9 = 3, 16 = 4, 1 = 1). Non-square layouts are also supported: `--grid 3x4` (3 rows × 4 columns).
- Without `--names`, files are named `cell-<row>-<col>.webp`.
- Default output is transparent **WebP** with a 512px long edge; add `--format png` for PNG, `--size 1024` for larger.
- How the script works: flood-fill the magenta background in from the edges → find each sticker's body by connected components (small bubbles/decorations are attached to the nearest body) → crop by grid bins, **keeping stickers that overflow a cell fully intact** without cutting them; hollow areas (e.g. inside a stethoscope loop) are keyed out by background colour, with anti-magenta-fringe handling.

**"Save to a specific folder / desktop"**: use the user's path if given; otherwise default to
`~/Desktop/<theme>-stickers/`.

### Step 5 · Verify cell by cell (don't skip)

Open `contact.png` with the Read tool and check **spelling** and content in each cell. For a bad cell
(missing/blurry text, off-theme) redo just that one:

1. Rewrite that cell's prompt with the "single" template (same style block + single sticker description) and generate a small image (1:1 `1k`/Medium is enough and cheaper).
2. `python3 scripts/slice_sheet.py fix.png --grid 1 --out /tmp/fix`.
3. Overwrite the corresponding file in the output folder with `/tmp/fix/…`.

## Style library (defaults to "retro pop"; can switch to "hand-drawn doodle")

Paste the whole matching "style block" into the `{style block}` slot of the prompt template. These two
are the flavour of trending sticker packs on Xiaohongshu/dribbble; **don't** use clean asset-library
icons (too old-school to feel current).

**Style 1 · retro pop mascot**

```
Style: bold funky retro pop-art sticker pack — anthropomorphic objects with
googly eyes, cheeky expressions and lots of attitude; chunky rounded bold
uppercase typography, arced or stacked, integrated into the sticker design;
badge shapes vary between stickers (circle, starburst, rounded rectangle,
pennant flag, organic blob); limited retro palette of cream, tomato red,
mustard yellow, teal green, cobalt blue and black, thick black outlines,
thick white die-cut border around every sticker; flat colors with subtle
vintage grain, no gradients, no realistic shading.
```

**Style 2 · hand-drawn doodle**

```
Style: playful hand-drawn doodle sticker pack — simple organic blobs, abstract
shapes and everyday objects with tiny naive faces, drawn with loose wobbly black
ink lines over flat bright color fills (cobalt blue, tomato red, lemon yellow,
bubblegum pink, teal, purple); quirky doodle hands, sparkles and squiggle
accents; rounded friendly handwritten-style text arced around the character;
minimal detail, generous negative space, cheerful naive energy; thick white
die-cut border around every sticker; no gradients, no shading, no realistic
rendering.
```

To add a style, write another `Style: …` paragraph as above and drop it into the template — style and theme are orthogonal.

## Known pitfalls

- **Text failures**: at Medium, long phrases or CJK text can blur or drop characters, so checking `contact.png` cell by cell is essential; redo bad cells individually (step 5).
- **Don't fight idempotency to "avoid duplicates"**: zooop's `submit.sh` uses `sha256(body)` as the idempotency key, so rerunning the same command after a timeout is safe (no double charge); if you really want several images with identical params, give each a different `ZOOOP_IDEMPOTENCY_KEY`.
- **Failed tasks are refunded automatically**; run `quote.sh` first to see the exact credits, then `submit`.
- **Pixel limit**: 1:1 only goes up to `2k`; 4k always fails.
- **Body count < grid count** (glow between stickers merges them into one connected component) → rerun `slice_sheet.py` with `--tolerance 44`; if the grid isn't perfectly aligned the script sorts by rows automatically, so usually nothing to do.
- **Brand elements can sneak in** (e.g. a swoosh-like mark on sneakers) → watch for it during verification and redo that sticker if it bothers you.
- **Dirty matte / grey edges**: tune `--tolerance` (default 28; the purer the background, the smaller it can be); increase it a little for magenta fringing.
