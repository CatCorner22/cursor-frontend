# Option E, Reverie's looks, and the free stack: what shipped

Repo: `AG-FrontEnd`, branch `feat/north-star-art-and-science`. Route URLs are unchanged, so saved links still work.

## 1. Option E: plain verbs

| Before | Now | URL (unchanged) | Reverie's look |
|---|---|---|---|
| Garden / Vision | **1 Plan** | `/` | map, kite |
| Studio | **2 Design** | `/?view=studio` | painter |
| Stratosphere | **3 Refine** | `/?view=studio&panel=stratosphere` | rocket |
| Watchtower / Critic | **4 Check** | `/quality` | astronaut |
| Target | **5 Download** | `/target` | hoop |
| Library | **Saved** | `/library` | reader |
| Horizon | **Progress** (More) | `/progress` | sunrise |
| Telescope | **Inspect a build** (More) | `/telescope` | astronaut |
| Taste | **Compare looks** (More) | `/taste` | kite |
| Welcome tour | **How it works** (Help) | `/welcome` | archer; changes at each tour step |
| Reverie page | **About Reverie** (Help) | `/reverie` | full wardrobe (11 looks) |
| (new) | **Jump to…** menu (Cmd/Ctrl+K) | anywhere | friendly face |

- **Header:** a numbered step row (Plan through Download), then Saved, More, Help and a **Jump to… (⌘K / Ctrl K)** menu. On phones the numbers are hidden so all five steps fit.
- **Jump menu:** press Cmd/Ctrl+K or click the button. You can search by old names too: typing "vision", "colors" or "watchtower" still finds the right screen.
- **Copy:** a full plain-language pass covered the screens, the README (new "Module names" table) and the handoff and technical docs.

````carousel
![Design at 1280px with the step row](../screenshots/design-1280.png)
<!-- slide -->
![Jump menu (Cmd/Ctrl+K)](../screenshots/jump-menu-1280.png)
<!-- slide -->
![Check at 1024px with Reverie's astronaut cue](../screenshots/check-1024.png)
<!-- slide -->
![Plan on a 390px phone](../screenshots/plan-390.png)
````

## 2. Reverie's wardrobe (11 looks, rebuilt from your Drive master kit)

![Reverie's eleven looks](../screenshots/reverie-looks.jpg)

![About Reverie: My wardrobe, at 1280px](../screenshots/wardrobe-1280.jpg)

- **Source:** your `Reverie-character-studio.zip` from Google Drive. All 79 checksums verified.
  - Every look is rebuilt from the approved masters by [rebuild-reverie-looks.py](../../scripts/rebuild-reverie-looks.py).
  - Wordmarks are removed shape by shape, never by cutting a rectangle through the art, so ears, whiskers and props stay whole.
  - Each look gets clear space around it, and the script rejects any image whose art touches the edge.
- **What the kit fixed:** my first version broke the kit's "never crop props" rule. It had trimmed the hoop's backboard and set the archer and astronaut tight against the image edge. Those are fixed now.
- **New 11th look:** "Friendly face", which now heads the Jump to… menu. The previously unused **archer** (her original Focus pose) now appears on **How it works**.
- **Rules and provenance:** [REVERIE-CHARACTER-GUIDE.md](../../docs/REVERIE-CHARACTER-GUIDE.md) lists the source and checksum for each look, plus the hard rules. [AGENTS.md](../../AGENTS.md) points to it.
  - She is never mirrored or recolored.
  - Old wordmarks never appear under the new labels.
  - She never certifies a result.
  - She never appears in customer exports.
- **Two components** in [BrandArt.tsx](../../src/components/BrandArt.tsx):
  - `ReverieLook` is a decorative picture that screen readers skip.
  - `ReverieCue` is a short "Tip from Reverie" with real text.
- **Code:** the list of looks is in [reverie-looks.ts](../../src/lib/reverie-looks.ts). Each module's label, hint, look, tip and search keywords are in [app-modules.ts](../../src/lib/app-modules.ts).
- **About Reverie** now has a "My wardrobe" section listing where each look appears. It also says "I never appear on the pages you make." Exports were checked and stay Reverie-free.

## 3. Free stack: both tracks ($0, no new dependencies)

| Track | What shipped | Where |
|---|---|---|
| 1 | **JSX AST codemods**: clickable `div`/`span` elements become real `<button type="button">`, and bare buttons get a `type`. Missing `alt` text and links without `href` are flagged for review. Nothing changes if you run it twice, and untouched code stays byte-for-byte identical. | [vibe-jsx-codemods.ts](../../src/lib/vibe-jsx-codemods.ts), wired into `vibe-code-rescue.ts` |
| 1 | **MCP tools** for outside AI editors: `heal_vibe_code`, `compile_oklch_palette` and `generate_starter_kit` (React or Astro) | [focus-free-tools-core.ts](../../src/lib/mcp/tools/focus-free-tools-core.ts) |
| 1 | **Cmd+K jump menu** (uses the `cmdk` package, which was already installed) | [CommandMenu.tsx](../../src/components/CommandMenu.tsx) |
| 2 | **Color-blind check** (Machado 2009 simulation of the main color-blindness types) and wide-gamut Display-P3 color tokens | [cvd-and-gamut.ts](../../src/lib/cvd-and-gamut.ts), as a new lens in `ArtAndScienceMeter` |
| 2 | **Astro starter, zero JavaScript**: 15 files, using built-in HTML menus and accordions. A sample kit was built with the real `astro build` and passed. | [vibe-astro-kit.ts](../../src/lib/vibe-astro-kit.ts), plus a download button in the page editor |

## 4. Verification

| Check | Result |
|---|---|
| `npx tsc --noEmit` (app and north-star-kit) | clean |
| `npm run lint` | 0 errors (13 warnings that were already there) |
| `npx vitest run` | 124 files, **1578 tests passed** (including 11 new Option E and Reverie tests) |
| north-star-kit tests | 62 passed |
| `npm run test:audit` | 44/44 |
| `npm run test:sites-build` | 8/8 |
| `npm run build` | succeeds |
| Page audit of exported designs: 5 page layouts × 6 conditions (phone, tablet, desktop, reduced motion, forced colors, text spacing) | 30/30, 0 failures. Some rules can't be measured automatically yet; they are reported as **unmeasured**, never as passes. |
| Visual check in a real browser: 9 screens at 1280 / 1024 / 390px | 0 horizontal overflow, 0 broken images, 0 page errors |
| Protected files: `bun.lock`, `package*.json`, `supabase/`, `drizzle/`, `directions.data.json`, and the read-only original repo (still at `cdaf92a`) | untouched |
| Paid AI (`AI_SPENDING_ENABLED`) | still `false` |

## 5. Candid caveats

- **axe-core is not added yet.** The repo blocks packages published in the last 24 hours, and the package lock is tracked, so I didn't add a dependency on my own. To add it: run `bun add -d axe-core@4`, then turn on the `--axe` option in `scripts/north-star-audit.mjs`.
- **Font fallback metrics are not done.** This is the step that stops text from shifting when web fonts load (via `@capsizecss` or fonttools). It's the next free item on the list.
- **Some old names remain on purpose.** "Design Vision" still appears in export wording because tests pin it. Internal identifiers, storage keys and file names also keep their old names, so saved work keeps loading.
- **The 9-stop guided path is still there,** now as the content of Plan. The top journey strip no longer shows numbers.
- **The codemods are conservative.** Elements with empty handlers, spread props, or buttons inside forms are flagged for you to review, never rewritten automatically.
- **North Star parity is still unproven.** Nothing here shows the output matches the best human frontend work. That claim still needs the blind 3-vs-3 comparison (`scripts/north-star-benchmark.mjs`).
- **New lockups with the Option E words don't exist yet** (for example, Reverie with the word "Design"). Following the kit's rules, the app shows only word-free looks. New lockups would have to be generated from the kit's references and approved by you.
