# Information Science, Optimal Digital Organization & Creative Cross-Disciplinary Research for `AG-FrontEnd`

This research blueprint explores **Information Science** and **seven unconventional, cross-disciplinary design sciences**—engineered specifically to preserve and strengthen **Reverie, the 9-stone Garden Path, and Focus's cute, calm, simple identity** ([`GardenHome.tsx`](../../src/components/GardenHome.tsx#L76-L187), [`CAT-SAMURAI.md`](../../docs/CAT-SAMURAI.md)).

---

## 1. The Sacred Contract: Why Reverie & The Garden Path Are Secretly Pure Information Science

Before adding new power, it is important to recognize something remarkable about what you already built in [`GardenHome.tsx`](../../src/components/GardenHome.tsx#L79-L248) and [`garden-content.ts`](../../src/lib/garden-content.ts#L49-L250):
- **Reverie walking along the blue-green river** (`reverie-kite.png` and `reverie-map-guide.png`),
- **The 9 numbered stepping stones** (`Choose → Gather → Arrange → Explore → ... → Check`),
- **The `"Keep it brief"` toggle**, and
- **The `Do · Changes · Check` formula** paired with tucked-away `<details>` lessons

already implement **Progressive Disclosure**, **Spatial Landmarks**, and **Calm Companion Psychology** better than almost any pro developer tool on the market.

> [!IMPORTANT]
> **The Reverie Shield (Zero Surface Bloat)**: None of the Information Science or architectural upgrades below should ever turn Focus into a complicated pro-CAD dashboard or replace Reverie's gentle voice with jargon. **Reverie stays warm, cute, and simple on the surface**—asking 1 or 2 everyday questions at Stones 2 & 3 (`Gather` and `Arrange`)—while the mathematical compilers below work **100% invisibly underneath** to structure the websites and apps Focus generates.

---

## 2. Core Information Science: Optimal Organization of Digital Information

Currently, [`knowledge.ts`](../../src/lib/knowledge.ts#L139-L151) cites broad-and-shallow menus (*Larson & Czerwinski, 1998*) and information scent (*Pirolli & Card, 1999*) as teaching notes, while Stones 2 & 3 ([`garden-content.ts`](../../src/lib/garden-content.ts#L106-L216)) rely on prose guidance. World-class human software and information architects organize digital information using **five computable laws**:

### A. Bonsiepe–Tullis Shannon Layout Entropy & Zero-Bit Redundancy Stripping
*Primary sources: Claude Shannon (1948); Gui Bonsiepe, Ulm School of Design (1968); Thomas Tullis, Bell Labs / Human Factors (1983, 1988); Comber & Maltby (1996); Edward Tufte, Data-Ink Ratio (1983).*

1. **Spatial Alignment Entropy**: Bonsiepe and Tullis applied Shannon's entropy formula to the bounding boxes $(x, y, w, h)$ of every element on a screen:
   $$H = - \sum_{i=1}^{k} p_i \log_2 p_i$$
   where $p_i$ is the proportion of elements sharing the $i$-th horizontal or vertical alignment edge, width, or height.
   - **Why AI UIs Look "Sloppy"**: Typical LLM layouts scatter 12–16 subtly unaligned left edges and inconsistent card heights ($H > 4.2\text{ bits}$, visual chaos)—or, conversely, repeat 100% identical boxes ($H \to 0$, monotonous AI wallpaper; Comber & Maltby proved user preference follows an inverted-U curve!).
   - **Compiler Gate**: Lock generated layouts onto **3–4 shared vertical grid axes** ($1.6 \le H_x \le 2.6\text{ bits}$) with **one intentional asymmetric focal break**, measured automatically in [`scripts/north-star-audit.mjs`](../../scripts/north-star-audit.mjs).
2. **Zero-Bit Surprisal Pruning**: In Shannon information theory, an event with probability $p = 1.0$ carries **$-\log_2(1) = 0\text{ bits}$ of information**.
   - When an AI generates 9 pricing or service cards that each have a button saying `"Learn more"` or 20 table cells that each repeat `"USD"` or `"Status: Active"`, those repeated tokens carry **zero bits of information** while multiplying visual clutter!
   - **Compiler Rule**: Hoist invariant units/labels once to the section or column header, make cards directly clickable with specific titles, and strip zero-information filler words (*"Welcome to our page"*, *"Use the form below to..."*).

### B. Object-Oriented UX (OOUX) & Sophia V. Prater's ORCA Framework
*Primary sources: Sophia V. Prater, OOUX & The ORCA Process (2015–2026); NN/g Object-Oriented UX guidelines.*

- **Why AI Web Apps Turn Into Spaghetti**: Vibe-coding tools design *verb-first / screen-first*. They generate a `"Home"` screen, a `"Search"` screen, and a `"Profile"` screen in isolation—so a `"Workshop"` card shows `(Title, Tag, Author)` on one page, `(Date, Price, Location)` on another, and calls it `"Session"` on the third!
- **How Senior Architects Organize Apps (`Objects → Relationships → CTAs → Attributes`)**:
  1. **Noun Extraction**: Identify the **2–4 real-world Objects** users care about (e.g., `Class`, `Instructor`, `Booking`).
  2. **Anti-Shape-Shifting DNA**: Every Object gets **one canonical attribute priority order** (`1. Name`, `2. Next Time + Price`, `3. Instructor`). Its compact mobile row, grid card, and full detail page are strict progressive projections of that *same* DNA—never shuffled or renamed!
  3. **Two-Way Relationship Bridges**: Every relationship renders bidirectional links (`Class → Instructor` AND `Instructor → Upcoming Classes`), eliminating dead-end screens.
- **How Reverie Asks This Simply on Stone 2 (`Gather`)**:
  > *"What are the main things visitors come here to look at or choose? (For example: Classes and Teachers, or Rooms and Dates.)"* — That single friendly question feeds the entire OOUX schema underneath!

### C. Wurman's LATCH Theorem + Bates's "Berrypicking" & Hearst's Faceted Discovery
*Primary sources: Richard Saul Wurman, Information Anxiety (1989); S.R. Ranganathan, Colon Classification (`PMEST`); Marcia Bates, "The Design of Browsing and Berrypicking Techniques," Online Review (1989); Marti Hearst, UC Berkeley Search User Interfaces (**91% participant preference** for faceted navigation).*

1. **Wurman's Finite 5 (`L·A·T·C·H`)**: Every collection of digital information can *only* be ordered by **L**ocation, **A**lphabet, **T**ime, **C**ategory, or **H**ierarchy/Magnitude (price, popularity, urgency).
   - **Rule**: Ban default **Alphabetical (`A–Z`)** sorting unless users already know exact proper nouns (like a contact list or country picker). Default services/products to **Hierarchy (Most Popular / Best Fit)** or **Time (Soonest Available)**, and group by **Category (`<= 5` basic-level buckets)**.
2. **Berrypicking & Zero-Dead-End Facets**: Marcia Bates proved real people rarely have one static search query; their question evolves as they inspect items ("berrypicking")—a finding reinforced by 2025–2026 multi-turn AI search studies showing pure chat/single-box search fails when user intent evolves piece by piece.
   - **Compiler Rule for Collections (`>= 6` items)**: Generate **visible Faceted Filter Chips with live result counts** (`Beginner (6)`, `Weekend (3)`, `Under \$40 (5)`), **prevent zero-result dead ends** before clicking, and include Bates's **"Berry Basket"** (a quiet `"Compare (2)"` or `"Saved"` tray) so users don't have to juggle 8 open browser tabs.

### D. Resource-Rational Information Foraging & Smith's Lostness Metric
*Primary sources: Pirolli & Card, Psychological Review (1999); Chi, Pirolli & Pitkow (`Bloodhound`); Larson & Czerwinski (CHI 1998); Resource-Rational POMDP Navigation Model (`arXiv:2603.11759`, March 2026); Lakoff & Rosch Prototype / Basic-Level Categorization.*

- Recent POMDP foraging simulations (`arXiv:2603.11759`, 2026) prove bounded-memory humans perform **partial scanning**—they click the *first* option crossing their satisficing **Information Scent** threshold rather than reading every menu item!
- **Three Hard Navigation Laws for `AG-FrontEnd`**:
  1. **Broad-and-Shallow Beats Narrow-and-Deep**: Maximum **2 hierarchy levels** (`5–7` top-level destinations; if `> 7`, cluster into `3–4` visibly titled groups—never nest level-3 flyout menus).
  2. **Basic-Level Visitor Vocabulary (*Lakoff & Rosch*)**: Ban superordinate corporate abstractions with near-zero information scent (`"Solutions"`, `"Resources"`, `"Capabilities"`, `"Platform"`). Require concrete basic-level nouns (`"Pricing"`, `"Templates"`, `"Book a Visit"`).
  3. **Smith's Lostness Gate ($L < 0.15$)**: In automated Playwright task walks, verify minimum-path efficiency:
     $$L = \sqrt{\left(\frac{N}{S} - 1\right)^2 + \left(\frac{R}{N} - 1\right)^2}$$
     where $R$ = required unique nodes, $N$ = unique nodes visited, $S$ = total steps. ($L = 0$ is effortless intuition; $L > 0.4$ means users are lost.)

### E. Three-Resolution Information Layering ("Bite · Snack · Meal" + Mayer Contiguity)
*Primary sources: Richard Mayer, Spatial & Temporal Contiguity Principles (Multimedia Learning); GOV.UK Service Manual.*

Every generated page and component should mirror Focus's own Garden Path structure:
- **Bite (`3 seconds`)**: Clear outcome headline + top figure + primary action (`<= 25 words`).
- **Snack (`15 seconds`)**: `3–4` front-loaded comparison bullets or OOUX summary cards right beside the decision (**Mayer's Spatial Contiguity**: never banish cancellation rules or fees to a distant FAQ page!).
- **Meal (`On demand`)**: Semantic `<details>` or drawer with full specs, edge cases, and methodology—keeping the surface serene for casual visitors while giving thorough readers 100% depth.

---

## 3. Creative Research: 7 Unexpected Disciplines That Unlock Human-Master Craft

To move past what *every* tech blog repeats, we researched how **Japanese landscape masters, Nintendo level directors, MIT urban planners, Airbus cockpit engineers, Swiss cartographers, film editors, and museum curators** organize complex reality for effortless human intuition:

### 1. Japanese Stroll Gardens (*Kaiyū-shiki-teien*): *Tobi-ishi*, *Miegakure* & *Ma*
*Sources: Edo Daimyo Stroll Garden treatises; Rachel & Stephen Kaplan, Attention Restoration Theory & Environmental Preference Matrix (1989).*
- ***Tobi-ishi* (Stepping-Stone Cadence)**: Japanese garden masters vary stone sizes to choreograph body rhythm—narrow stones for smooth forward motion, followed by a wide flat **Viewing Stone (*Kyakuseki*)** where you pause, look up, and take in the view.
  - *Application*: Both on Focus's **Garden Path** and inside generated long-form pages, alternate compact action beats with calm visual "Viewing Stones" (live preview moments) instead of monotonous uniform spacing.
- ***Miegakure* ("Hide and Reveal" / Kaplan's *Coherence + Mystery*)**: Environmental psychology proves humans feel most drawn to spaces that combine **high immediate Coherence** (orderly right now) with **gentle Mystery** (an inviting glimpse of what lies one step ahead, without showing the whole maze at once).

### 2. Nintendo's *Kishōtenketsu* ("Self-Teaching Interfaces Without Tutorials")
*Sources: Koichi Hayashida (Super Mario 3D World / Odyssey); George Fan (Plants vs. Zombies invisible onboarding).*
- Great human apps are **educational without popup coach-marks** (`"Tip 1 of 6: Click here"`—skipped by >80% of users). Nintendo uses 4-act **Kishōtenketsu**:
  1. **Ki (Safe Sandbox)**: Put 1 live, playful, zero-risk control right in the first screen with real sample data (impossible to break!).
  2. **Shō (Immediate Consequence)**: Moving that control updates a tangible preview in `<50ms`.
  3. **Ten (Twist / Connection)**: Show one smart insight (*"Switching to Tuesday saves \$20"*).
  4. **Ketsu (Confident Action)**: Commit with zero confusion.

### 3. MIT Urban Wayfinding: Kevin Lynch's *The Image of the City* (1960)
*Sources: Kevin Lynch, MIT Press (1960) — Paths, Edges, Districts, Nodes, Landmarks.*
- **Why AI Multi-Page Apps Disorient Users**: Every screen looks like the exact same grey-and-white card template—urban sprawl with zero **Imageability**!
- **Compiler Upgrade**: Give multi-screen apps distinct **Districts** (browsing/discovery screens feel airy and gallery-like; checkout/account-security screens feel quiet, narrow, and sheltered) and **Landmarks** (one unmistakable visual anchor—just as **Reverie** anchors the Garden Path, a persistent visual Summary Ticket anchors a booking flow).

### 4. Airbus "Dark Cockpit" Philosophy & Endsley's Situation Awareness
*Sources: Airbus Flight Deck Human Factors; Mica R. Endsley, Designing for Situation Awareness (1995; 3rd Ed., 2025); FAA AI Human Factors Guidance (2025).*
- **The "Dark Cockpit" Chromatic Budget**: On an Airbus flight deck, **when all systems are healthy, the panel is calm monochrome—zero colored lights glow**. Color lights up *only* when an anomaly or action demands human eyes! AI dashboards fail because they paint `"Active"` neon green, `"Plan: Pro"` purple, `"Verified"` blue, and `"Synced"` teal—destroying pre-attentive pop-out.
- **Endsley's 3-Level Metric Card**: Every generated dashboard widget must pair **Level 1 (Perception: `"4 unpaid invoices"`)** + **Level 2 (Comprehension: `"\$2,180 · oldest is 9 days overdue"`)** + **Level 3 (Projection/Action: `"Send polite reminder"` button)**.

### 5. Swiss Cartographic Generalization ("Semantic Zoom" vs. Lazy Mobile Stacking)
*Sources: Eduard Imhof; Jacques Bertin, Semiology of Graphics (1967); Horak et al., Responsive Visualization; Cartographic Generalization & Cognitive Load (Tandfonline, 2025).*
- Amateur responsive CSS stacks a 4-column desktop table/grid into a **9,000-pixel-tall phone scroll**. Master cartographers use **Scale-Dependent Semantic Generalization**: as viewport shrinks from `1440px` to `390px`, apply **Selection + Aggregation + Symbol Change**—transforming wide multi-column rows into compact 2-line OOUX summary rows (preserving top-3 attributes + 1-tap inline sheet expansion) so a whole collection fits in **1.5 mobile screens**!
- Enforce **Bertin's Retinal Hierarchy** for data visuals: encode quantities by **2D Position / Aligned Bar Length first** (`5×` more accurate than circle areas, pie wedges, or color gradients).

### 6. Walter Murch's *Eye-Trace Continuity* & Film Editing Rhythm
*Source: Walter Murch, In the Blink of an Eye (2001).*
- When transitioning between steps, tabs, or detail views, keep the **primary heading and focal anchor within $\Delta X \le 120\text{px}, \Delta Y \le 80\text{px}$** of the user's prior gaze point (enhanced smoothly with native CSS `@view-transition { navigation: auto; }`)—just like [`GardenHome.tsx`](../../src/components/GardenHome.tsx#L155-L157) already anchors `#garden-heading` while Reverie moves along the path!

### 7. Museum Curatorial Pacing & Stanford's *Media Equation* (How Reverie Stays Magical)
*Sources: Beverly Serrell, Exhibit Labels (2015); Stephen Bitgood (Museum Fatigue); Byron Reeves & Clifford Nass, The Media Equation, Stanford University.*
- **Serrell's 50-Word Plaque Ceiling**: Visitors skip explanatory blocks exceeding ~50 words unless paired immediately with a visual specimen.
- **Why Reverie Succeeds Where "Clippy" Failed**: Stanford's *Media Equation* proved humans treat onscreen characters with real social rules—interrupting someone mid-thought triggers irritation, while a **quiet, polite companion standing beside the path** builds trust and calm.
  - **Enhancing Reverie Gently**: Keep Reverie's cream-and-ginger art, kite, and map guide intact! Let Reverie offer **optional, one-sentence "Garden Whispers"** when the Information Science engine spots an improvement (e.g., *"These 11 items might feel calmer grouped into 3 simple categories—want to peek?"*), with zero popups and instant 1-click preview/undo.

```mermaid
flowchart TD
  Surface["Calm Surface (Retained 100%)\n• Reverie (Kite & Map Guide)\n• 9-Stone Garden Path & Blue-Green River\n• Cute, Simple 'Do · Changes · Check' Rhythm"]
  Underneath["Invisible Information-Science Engine\n• OOUX Noun Schema (Anti-Shape-Shifting)\n• Wurman LATCH + Zero-Dead-End Berrypicking\n• Bonsiepe–Tullis Alignment Entropy Gate\n• Dark-Cockpit Color Budget + Semantic Zoom"]
  Deliverable["North-Star Deliverable\n• Effortlessly Scannable (Bite · Snack · Meal)\n• Self-Teaching Kishōtenketsu Micro-Sandboxes\n• Distinct Lynchian Districts & Landmarks\n• Indistinguishable from a Principal Architect"]

  Surface -->|"1–2 Simple Human Questions\nat Stones 2 & 3"| Underneath
  Underneath -->|"Compiles Clean HTML / React"| Deliverable
```

---

## 4. Five New Rare Information-Science Assets to Add to `AG-FrontEnd`

1. **`north-star-kit/ia/entropy-and-redundancy.ts` — Bonsiepe–Tullis Grid Entropy & Zero-Bit Redundancy Scorer**:
   - Measures DOM bounding-box alignment entropy ($H_x, H_y, H_w, H_h$) to catch sloppy LLM misalignments, plus Shannon token surprisal to flag repeated zero-bit card buttons/units and rainbow "Christmas-tree" status badges (Airbus Dark-Cockpit check).
2. **`src/lib/ooux-latch-compiler.ts` — Noun-First OOUX + LATCH Schema Engine Behind Stones 2 & 3**:
   - Turns 1–2 friendly answers on the Garden Path into a canonical `ObjectMap` that guarantees identical attribute ordering across mobile rows, desktop cards, and detail views, chooses the optimal LATCH sort axis (never lazy `A–Z`), and emits zero-dead-end Berrypicking filter chips.
3. **`north-star-kit/ia/scent-and-lostness.ts` — Basic-Level Vocabulary & Smith's Lostness Simulator**:
   - Flags low-scent corporate jargon (`"Solutions"`, `"Resources"`, `"Synergies"`), enforces `<= 2`-level broad-shallow menus, and computes Smith's Lostness ($L < 0.15$) across synthetic task trails.
4. **`src/deliverable-primitives/semantic-zoom/` — Cartographic Responsive Generalization Components**:
   - Drop-in collection/table/comparison primitives that generalize gracefully across desktop, tablet, and `390px` phones via **Selection + Aggregation + Inline Sheet Expansion** instead of 10-screen stacked card walls, paired with Walter Murch CSS View-Transition eye-trace continuity.
5. **`src/lib/reverie-whispers.ts` — Reverie's Calm Architectural Translations**:
   - A small, hand-crafted voice pack translating every mathematical finding (entropy, OOUX mismatches, museum-fatigue walls of text, weak scent) into **warm, 1-sentence Reverie whispers** on the Garden Path—keeping Focus cute, encouraging, and 100% jargon-free.
