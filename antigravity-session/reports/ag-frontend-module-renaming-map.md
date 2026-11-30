# Module Renaming & Navigation Consolidation Map for `AG-FrontEnd`

In the current codebase ([`AppHeader.tsx`](../../src/components/AppHeader.tsx#L54-L93), [`BrandArt.tsx`](../../src/components/BrandArt.tsx#L2-L27), [`routeTree.gen.ts`](../../src/routeTree.gen.ts#L206-L238)), the app exposes **18 navigation destinations** mixing five unrelated metaphors:
- **Optics / Aiming**: *Focus, Vision, Target, Telescope*
- **Aviation / Space**: *Stratosphere, Horizon*
- **Fortress**: *Watchtower*
- **Hiking**: *Your journey (Garden Path), Field guide*

Below are **three cohesive replacement naming families** centered on **Reverie**, plus how we consolidate overlapping tools so the top bar drops from **18 links to 3 self-explanatory primary destinations**.

---

## 1. Complete Crosswalk: Every Existing Module Mapped Across 3 Options

| Current Name & Route | What It Actually Does | ★ Option 1: Plain Studio Desk *(Recommended — 10/10 Clarity)* | Option 2: Reverie’s Sketchbook *(Cozy Art-Desk Theme)* | Option 3: Tailor’s Workshop *(Try-On / Outfit Theme)* | Consolidation Action |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`Focus`** *(App Name)* | Top-level product | **Focus** *(or **Reverie Studio**)* | **Reverie Studio** *(or **Focus**)* | **Focus Workshop** | Keep **Focus** (with *"with Reverie"* subtitle) or rename to **Reverie Studio**. |
| **`Your journey` / `Garden Path`** (`/`) | 9-stop planning lobby | **Studio Desk** | **Drawing Board** | **Workshop** | **Merge with `Vision`** into the single split-screen home (`/`). |
| **`Vision`** (`/?view=studio` & spec doc) | Design studio + exported spec plan | **Studio Desk** *(workspace)* / **Design Plan** *(exported doc)* | **Drawing Board** / **Blueprint** | **Mirror** / **Style Card** | Retire *"Vision"*—call the workspace **Studio Desk** and the spec **Design Plan**. |
| **`Stratosphere`** (`/stratosphere`) | Fine-tune colors, fonts, spacing, buttons | **Swatches** *(or **Look & Feel**)* | **Palette** *(or **Swatch Book**)* | **Fitting Room** | Becomes **Tab 3 (`Swatches`)** right inside the Studio Desk (no separate page jump!). |
| **`Discover my taste`** (`/taste`) | Quick A/B visual preference picks | **Style Matcher** *(inline starter)* | **Moodboard** | **Style Quiz** | Embed right inside **Tab 1 / Tab 3** as *"Not sure? Pick between 2 looks."* |
| **`Showcase`** (`/showcase`) | Starter directions & examples | **Starters** | **Gallery** | **Lookbook** | Becomes **Tab 1 (`Starter`)** on the Studio Desk. |
| **`Target`** (`/target`) | Export ZIP, prompts, or React patch | **Publish & Export** | **Pack & Ship** | **Take Home** | Becomes **Tab 4 (`Publish & Export`)** on the Studio Desk (`cat-handoff.png` lives here!). |
| **`Telescope`** (`/telescope`) | Inspect local HTML/ZIP & receipt | **Site Check** *(File tab)* | **Loupe** *(Inspect file)* | **Fit Check** | **Merge** `Telescope` + `Critic` + `Quality lab` + `Proof` into **one `Site Check` page**! |
| **`Check a live site` / `Critic`** (`/critic`) | Audit a public URL | **Site Check** *(Live URL tab)* | **Loupe** *(Live URL)* | **Fit Check** *(Live URL)* | Unified with `Telescope` & `Quality lab`: *"Paste a URL or drop a file."* |
| **`Quality lab`** (`/quality`) | Check pasted HTML snippet | **Site Check** *(Code tab)* | **Loupe** *(Paste HTML)* | **Seam Check** | 3rd input tab inside unified **Site Check**. |
| **`Before & after` / `Proof`** (`/proof`) | Compare old vs. restyled site | **Before & After** *(toggle inside Site Check & Desk)* | **Side-by-Side** | **Mirror Compare** | Built-in toggle inside both **Studio Desk** and **Site Check**. |
| **`Horizon`** (`/progress`) | Project readiness & next steps | **Readiness** *(inline pill)* | **Bookmarks** | **Fit Checklist** | Show live on the Studio Desk status bar instead of a separate page! |
| **`My designs` + `Projects` + `Brands`** (`/library`, `/brands`) | Saved work, cloud sync & brand groups | **Saved Work** *(with Brand folders)* | **My Shelf** *(matches `cat-library.png`!)* | **Wardrobe** | **Merge all 3** into one clean **Saved Work** (or **My Shelf**) screen with folders. |
| **`Watchtower`** (`/watchtower`) | Weekly automated live-site check | **Live Monitor** | **Night Watch** *(Reverie watching overnight!)* | **Care Monitor** | Tuck under **`More ▾`** (only relevant *after* someone publishes a site). |
| **`MCP`** (`/mcp`) | Connect Cursor, Claude Code, etc. | **Connect Coding AI** | **Studio Bridge (MCP)** | **Developer Bridge** | Tuck under **Tab 4 (`Publish & Export`)** + **`More ▾`**. |
| **`Field guide` + `Welcome`** (`/field-guide`, `/welcome`) | Optional learning & glossary | **Reverie’s Sketchbook** *(optional notes)* | **Reverie’s Sketchbook** | **Style Guide** | Purely optional cozy reading under **`More ▾`**—never needed to use the app! |
| **`Blind review room`** (`/review-room`) | Human vs. generated blind benchmark | **Blind Benchmark** *(Dev tool)* | **Tasting Room** | **Blind Comparison** | Hide under **`More ▾ → Developer Tools`** so everyday users never trip over it. |

---

## 2. Why Option 1 ("Plain Studio Desk" + Cozy Reverie Touch) Wins

> [!TIP]
> **Zero-Help Rule of Thumb**: Use **100% literal action words** on every primary button (`Studio Desk`, `Words & Sections`, `Swatches`, `Publish & Export`, `Saved Work`, `Site Check`), and save **playful Reverie charm** for optional cozy corners (`Reverie’s Sketchbook`, `Meet Reverie`, and Reverie's illustrations on the desk).

Look at what happens to [`AppHeader.tsx`](../../src/components/AppHeader.tsx#L54-L93) under **Option 1**:

- **Before (18 Header Links + 5 Codenames)**:
  `Your journey` · `My designs` · `Tools ▾ [Vision, Stratosphere, Target, Telescope, Horizon, Quality lab, Blind review room, Discover my taste, Check a live site, Brand collections, Site monitor, Before & after]` · `Help ▾ [Reverie’s field guide, Detailed walkthrough, About Reverie, Privacy]`
- **After (3 Self-Explanatory Primary Tabs + 1 Quiet `More ▾` Menu)**:
  1. **`Studio Desk`** — Build, click-to-edit words, try swatches, and publish/export in one place.
  2. **`Saved Work`** — All your designs, versions, backups, and brand folders (`cat-library.png`).
  3. **`Site Check`** — Paste any live URL, HTML snippet, or ZIP to check accessibility, visual clutter, and security.
  4. **`More ▾`** — `Connect Coding AI (MCP)` · `Live Monitor` · `Reverie’s Sketchbook` · `Meet Reverie` · `Developer Benchmark`.

### Technical Migration Note (Zero Broken Links)
When we update these titles in [`AG-FrontEnd`](../../):
- Keep clean route redirects from `/stratosphere`, `/target`, `/telescope`, `/progress`, `/watchtower`, and `/field-guide` so saved bookmarks and tests migrate smoothly.
- Replace the 4 sub-brand logos in [`BrandArt.tsx`](../../src/components/BrandArt.tsx#L11-L18) (`vision-imagine.png`, `horizon-next.png`, `telescope-explore.png`, `target-prepare.png`) with **one clean top-left logo + Reverie's existing approved poses** (`cat-library.png`, `cat-handoff.png`, `reverie-map-guide.png`).
