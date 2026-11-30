# 100% Free Languages, Plugins & Module Naming Choices (Preserving Reverie)

---

## 1. Important Note on Your Reverie `.zip` File & Existing Repo Artwork

> [!IMPORTANT]
> **How to share the `.zip` from your computer’s `Downloads` folder:**  
> Because I run inside an isolated Linux cloud workspace (`/home/antigravity`), I cannot directly read your local computer’s `Downloads` folder until you **drag-and-drop or attach the `.zip` file directly into this chat** (just as `Cursor` was attached earlier, which staged it at `/home/antigravity/upload/`). As soon as you attach it, I will inspect every sticker, character sheet, and technical specification inside it.

Meanwhile, I visually inspected all **13 Reverie PNG assets** already checked into [`public/brand/`](../../public/brand) alongside [`BrandArt.tsx`](../../src/components/BrandArt.tsx), [`reverie.ts`](../../src/lib/reverie.ts), [`reverie.tsx`](../../src/routes/reverie.tsx), and [`BRAND.md`](../../docs/BRAND.md). That visual audit revealed a critical implementation detail for renaming modules:

| Asset Group in [`public/brand/`](../../public/brand) | Files | Visual Content Found | Impact on Renaming Modules |
| :--- | :--- | :--- | :--- |
| **6 Text-Free Character & Scene PNGs** | `reverie-map-guide.png`, `reverie-kite.png`, `reverie-stratosphere.png`, `cat-library.png`, `cat-handoff.png`, `cat-icon.png` / `cat-touch.png` | Pure transparent character art of Reverie (map + pencil behind ear, coral/gold kite, red coin-rocket, flower sketchbook, ribbon parcel). **Zero baked-in text.** | Can be paired immediately with **any** new module title in live HTML/CSS type. |
| **5 Wordmark Banner PNGs (`1020×340` / `768×256`)** | `focus-aim.png`, `vision-imagine.png`, `horizon-next.png`, `target-prepare.png`, `telescope-explore.png` | Reverie’s illustration sits cleanly on the **left** (`x ≈ 0–460px`) with transparent space before the dark-forest wordmark (`Focus`, `Vision`, `Horizon`, `Target`, `Telescope`) on the **right**. | Either your Reverie `.zip` handoff pack already includes the unlettered poses, **or** we can non-destructively slice the left character region into clean transparent PNGs and render the new module names as real accessible HTML text! |

---

## 2. Research: 100% Free Languages, Compilers, Libraries & Plugins (`\$0` Forever)

Every option below is **100% free and open-source** (`MIT`, `Apache-2.0`, `MPL-2.0`, `BSD-3`, or `SIL OFL`), requires **no paid API keys or SaaS subscriptions**, and fits cleanly into [`AG-FrontEnd`](../../)’s Vite 8 + React 19 + TypeScript 5.8 + Cloudflare Workers architecture.

### A. Hidden Free Gems *Already Installed* in [`package.json`](../../package.json) (Zero New Bundle Install Needed!)
1. **[`@babel/parser`](../../package.json#L35) (`MIT`, `v7.29.14` — already installed!):**
   - **What it unlocks:** Upgrades [`vibe-code-rescue.ts`](../../src/lib/vibe-code-rescue.ts) from regex matching to **exact JSX / TSX Abstract Syntax Tree (`AST`) codemods**—allowing Focus to safely transform `<div onClick={fn}>...</div>` into `<button type="button" onClick={fn}>...</button>` across multi-line nested JSX without ever breaking balanced tags.
2. **[`@lovable.dev/mcp-js`](../../package.json#L37) + [`mcp.ts`](../../src/routes/mcp.ts) (`MIT` — already installed!):**
   - **What it unlocks:** Focus already has an MCP endpoint with a single tool ([`check-page.ts`](../../src/lib/mcp/tools/check-page.ts)). We can add free local MCP tools (`heal_vibe_code`, `compile_oklch_palette`, `generate_react_kit`) so users of **Cursor, Claude Code, Windsurf, Cline, and VS Code** can plug Focus directly into their editor as a free UI-craft guardrail plugin!
3. **24 [`@radix-ui/react-*`](../../package.json#L38-L63) Primitives + `vaul` + `cmdk` (`MIT` — already installed!):**
   - **What it unlocks:** Keyboard-accessible command palette (`Cmd+K` instant studio navigation via `cmdk`) and accessible mobile drawers (`vaul`) with zero extra dependencies.

### B. High-Impact Free Languages & WebAssembly (`WASM`) Engines to Add
| Free Technology | Language / Runtime | License & Cost | Specific Advantage Over Replit / Cursor / Lovable |
| :--- | :--- | :--- | :--- |
| **`lightningcss-wasm`** | Rust → WebAssembly | `MPL-2.0` · \$0 | Parses, validates, minifies, and gamut-maps modern CSS (`oklch()`, `color-mix()`, `light-dark()`, container queries) **in the browser ~100× faster than JS**—eliminating regex fragility when auditing or rescuing external stylesheets. |
| **`kiwi.js` (Cassowary Solver)** | TypeScript (`~12 KB`) | `BSD-3` · \$0 | Implements Apple Auto Layout’s linear inequality simplex solver (`REQUIRED` / `STRONG` / `WEAK` constraints) so Focus can mathematically solve multi-breakpoint card widths and whitespace proportions. |
| **Native HTML5.3 + CSS Level 4/5** | Browser Platform Standards | W3C · \$0 | Zero-JS `<dialog>`, `popover="auto"`, `@view-transition { navigation: auto; }`, `@starting-style`, `light-dark()`, and CSS container queries (`@container`) inside exported pages—delivering 60fps interaction with **0 KB of runtime JS**. |
| **Astro (`.astro`) Export Target** | Astro / HTML-first Islands | `MIT` · \$0 | Adding an `"Export Astro + Tailwind kit"` option alongside [`vibe-component-kit.ts`](../../src/lib/vibe-component-kit.ts) gives users a zero-JS-by-default multi-page static/SSR project that hits `100/100` Lighthouse out of the box. |
| **`satori` + `@resvg/resvg-wasm`** | TypeScript + Rust WASM | `MIT` / `MPL-2.0` · \$0 | Automatically generates crisp **1200×630 OpenGraph social share cards (`og-image.png`)** inside every exported ZIP using the owner’s exact `OKLCH` palette and embedded WOFF2 fonts! |

### C. Free Perceptual Science, Font Tooling, Accessibility & Local WebGPU AI
| Free Package / Tool | Category | License & Cost | What It Adds to `AG-FrontEnd` |
| :--- | :--- | :--- | :--- |
| **`culori`** | Color Appearance & CVD Science | `MIT` · \$0 | Adds **Color-Vision Deficiency (`CVD`) simulation** (Deuteranopia, Protanopia, Tritanopia—covering ~8% of male visitors) + Display-P3 wide-gamut token export alongside sRGB fallbacks. |
| **`fonttools` (`pyftsubset`) + `@capsizecss/unpack`** | OpenType Font Engineering | `MIT` · \$0 | Build-time CLI + metric extractor to subset and bundle the **remaining 13 SIL OFL display/body fonts** into `assets/vendor-fonts/` with exact `ascent-override` / `size-adjust` metrics (`CLS = 0` for all 22 heading + 13 body fonts). |
| **`axe-core` + `@axe-core/playwright`** | Automated Accessibility Engine | `MPL-2.0` · \$0 | Plugs ~90 zero-false-positive WCAG 2.2 AA/AAA rules directly into [`north-star-audit.mjs`](../../scripts/north-star-audit.mjs) alongside Focus’s 14 visual-craft checks. |
| **`pixelmatch` + `pngjs`** | Visual Regression Diffing | `ISC` / `MIT` · \$0 | Tiny (`~150 LOC`) perceptual pixel-diff engine for `/proof` (`Before & after`) and `north-star-audit.mjs` across `320px`, `768px`, and `1440px`. |
| **`@huggingface/transformers` v3 (WebGPU)** | 100% Browser-Local AI (Optional) | `Apache-2.0` · \$0 | Runs tiny quantized models (`SmolVLM-256M` or `all-MiniLM-L6-v2`) **entirely inside the user’s browser Web Worker** (`\$0` server cost forever, `AI_SPENDING_ENABLED` stays `false`!) to draft accessible image `alt` descriptions or rank semantic briefs offline. |
| **`shiki`** | Syntax Highlighting Engine | `MIT` · \$0 | VS Code’s exact grammar highlighter—renders healed JSX/CSS in `/quality` using the user’s live `OKLCH` theme. |
| **Style Dictionary v4 / Penpot Tokens** | Open Design Tool Interop | `Apache-2.0` / `MPL-2.0` · \$0 | Exports `design-tokens.json` directly compatible with **Penpot** (the 100% free, open-source Figma alternative) and Tokens Studio. |

---

## 3. Module Naming Choices (Reverie Retained 100%)

Today, [`AppHeader.tsx`](../../src/components/AppHeader.tsx#L54-L93) exposes **15 separate items** mixing four competing metaphors (*Optometry*: `Focus`, `Vision`; *Space*: `Stratosphere`, `Telescope`; *Sports/Archery*: `Target`; *Landscape*: `Garden Path`, `Horizon`, `Watchtower`).

Regardless of which naming theme you pick below, I strongly recommend **collapsing the top navigation to 5 self-evident destinations** (with secondary power tools nested calmly inside `Check & Repair` and `My Designs`):

### Side-by-Side Comparison of 5 Naming Families

| Current Route / Module | **Option A: Studio Atelier** *(Recommended — clearest)* | **Option B: Daydream to Reality** *(From Reverie’s meaning)* | **Option C: Artist’s Sketchbook** *(Matches easel & book art)* | **Option D: River & Lantern** *(Cat Samurai world)* | **Option E: Ultra-Plain Verbs** *(Zero metaphor)* |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **App Title** | **Focus** *(with Reverie)* | **Reverie Studio** *(or Focus)* | **Focus Atelier** | **Focus** | **Focus** |
| **`/` (`Garden Path` · 9-step setup)** | **Guided Setup** | **Daydream** | **Sketch** | **Stepping Stones** | **Plan** |
| **`/?view=studio` (`Vision` · main studio)** | **Design Studio** | **Canvas** | **Easel** | **Workshop** | **Design** |
| **`/stratosphere` (`Stratosphere` · fine-tune)** | **Polish & Details** | **Craft** | **Palette** | **Brushwork** | **Refine** |
| **`/quality` + `/critic` + `/telescope` *(unified quality & repair hub)*** | **Check & Repair** *(Quality Lab + Vibe Surgeon + Live Site Check)* | **Loupe** *(Inspect & Heal)* | **Proofing** *(Audit & Surgeon)* | **Lantern** *(Check & Heal)* | **Check** |
| **`/target` (`Target` · export & build pack)** | **Export & Handoff** | **Parcel** | **Press** | **Bridge** | **Download** |
| **`/library` + `/progress` (`My designs` + `Horizon`)** | **My Designs** *(with Readiness Checklist)* | **Sketchbook** | **Portfolio** | **Keep** | **Saved** |
| **`/taste` (`Discover my taste`)** | **Taste Finder** | **Moodboard** | **Color & Type Study** | **Tea Room** *(or Taste)* | **Compare Looks** |
| **`/field-guide` + `/reverie`** | **Reverie’s Guide** & **About Reverie** | **Reverie’s Guide** & **About Reverie** | **Reverie’s Sketchbook Guide** | **Reverie’s Field Guide** | **How It Works (with Reverie)** |

### Candid Advice on Choosing Between Options A–E
- **Why Option A (*Studio Atelier*) or Option B (*Daydream to Reality*) works best:**
  - **Option A (`Guided Setup` → `Design Studio` → `Polish & Details` → `Check & Repair` → `Export & Handoff`)** achieves the **Zero-Help Goal** immediately: first-time users of any generation never have to guess what `Stratosphere`, `Telescope`, `Horizon`, or `Target` mean, while Reverie remains warm and present throughout.
  - **Option B (`Daydream` → `Canvas` → `Craft` → `Loupe` → `Parcel` + `Sketchbook`)** has the **strongest poetic & brand moat** if you pair each evocative word with a 2-word subtitle (e.g., `Canvas · Design studio`, `Parcel · Export & handoff`), because every single name matches Reverie’s existing illustrations (`vision-imagine.png` easel = `Canvas`, `cat-library.png` book = `Sketchbook`, `cat-handoff.png` ribbon box = `Parcel`, *"Reverie means a pleasant daydream"* = `Daydream`!).
  - **You can also mix and match!** For example: keep **`Focus`** (or **`Reverie Studio`**) as the app name, use **Option A’s plain labels** in the top navigation bar, and use **Option B’s names** (`Sketchbook`, `Canvas`, `Parcel`) for Reverie’s illustrated empty states and section headers.
