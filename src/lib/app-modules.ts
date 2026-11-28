import type { FileRouteTypes } from "@/routeTree.gen";
import type { GardenSearch } from "@/lib/garden-navigation";
import type { ReverieLookId } from "@/lib/reverie-looks";

/**
 * Plain-verb module names ("Option E"). Every label says what the person does
 * on that screen, so nobody needs a glossary. URLs are unchanged so saved
 * links and bookmarks keep working.
 */
export type AppModule = {
  id: string;
  label: string;
  /** One short line that says what happens there. */
  hint: string;
  to: FileRouteTypes["to"];
  /** Opens the design studio (and optionally its fine-tune panel) on the home route. */
  search?: { view: "studio"; panel?: "stratosphere" };
  look: ReverieLookId;
  /** Reverie's line for that screen. Encouraging, never a claim of success. */
  cue: string;
  group: "steps" | "more" | "help";
  /** Extra words people might type into the jump menu. */
  keywords?: string[];
};

export const APP_MODULES: AppModule[] = [
  {
    id: "plan",
    label: "Plan",
    hint: "Say who the page is for and what it should do",
    to: "/",
    look: "map",
    cue: "Let’s sketch the route first: who it’s for, and what they need to do.",
    group: "steps",
    keywords: ["start", "brief", "journey", "home", "new"],
  },
  {
    id: "design",
    label: "Design",
    hint: "Pick a look and edit the words",
    to: "/",
    search: { view: "studio" },
    look: "painter",
    cue: "Easel’s up. Try a look, change the words, and keep what feels like you.",
    group: "steps",
    keywords: ["studio", "vision", "editor", "page", "words"],
  },
  {
    id: "refine",
    label: "Refine",
    hint: "Fine-tune colors, type, and spacing",
    to: "/",
    search: { view: "studio", panel: "stratosphere" },
    look: "rocket",
    cue: "Small adjustments, big lift. I’ll flag anything that makes text hard to read.",
    group: "steps",
    keywords: ["fine-tune", "stratosphere", "colors", "fonts", "spacing"],
  },
  {
    id: "check",
    label: "Check",
    hint: "Measure the page and get a repair list",
    to: "/quality",
    look: "astronaut",
    cue: "Helmet on. I only mark what was actually measured; the rest stays “not checked”.",
    group: "steps",
    keywords: ["quality", "audit", "accessibility", "contrast", "test", "fix code"],
  },
  {
    id: "download",
    label: "Download",
    hint: "Get files and build steps for your builder",
    to: "/target",
    look: "hoop",
    cue: "Lining up the shot: one clear change, packed with the steps your builder needs.",
    group: "steps",
    keywords: ["target", "build", "handoff", "export", "zip", "files"],
  },
  {
    id: "saved",
    label: "Saved",
    hint: "Open designs you saved earlier",
    to: "/library",
    look: "reader",
    cue: "Everything you’ve saved is on this shelf, ready to pick back up.",
    group: "steps",
    keywords: ["library", "my designs", "history", "open"],
  },
  {
    id: "compare",
    label: "Compare looks",
    hint: "Choose between two looks to learn your taste",
    to: "/taste",
    look: "kite",
    cue: "Let’s see which way the wind blows. Pick the one you like; there are no wrong answers.",
    group: "more",
    keywords: ["taste", "duel", "style", "preference"],
  },
  {
    id: "progress",
    label: "Progress",
    hint: "See what’s done and what to do next",
    to: "/progress",
    look: "sunrise",
    cue: "Here’s how far you’ve come, and the next small step.",
    group: "more",
    keywords: ["horizon", "next steps", "status", "readiness"],
  },
  {
    id: "inspect",
    label: "Inspect a build",
    hint: "Look inside a ZIP or HTML file before you share it",
    to: "/telescope",
    look: "astronaut",
    cue: "Hand me the file and I’ll look closely, without changing anything.",
    group: "more",
    keywords: ["telescope", "zip", "html", "receipt"],
  },
  {
    id: "live-site",
    label: "Check a live site",
    hint: "Measure a public web address",
    to: "/critic",
    look: "astronaut",
    cue: "Paste an address and I’ll measure what I can reach.",
    group: "more",
    keywords: ["critic", "url", "website", "makeover"],
  },
  {
    id: "before-after",
    label: "Before & after",
    hint: "A generic AI page next to a Focus page",
    to: "/proof",
    look: "painter",
    cue: "Same brief, two pages. You decide which one works better.",
    group: "more",
    keywords: ["proof", "compare", "example"],
  },
  {
    id: "review-room",
    label: "Blind review",
    hint: "Rate pages without knowing who made them",
    to: "/review-room",
    look: "reader",
    cue: "No names, no hints. Just tell me which page you’d trust.",
    group: "more",
    keywords: ["benchmark", "blind", "rate"],
  },
  {
    id: "brands",
    label: "Brand collections",
    hint: "Keep several builds on one brand look",
    to: "/brands",
    look: "parcel",
    cue: "One brand, many builds, all wearing the same colors.",
    group: "more",
    keywords: ["brand", "collection", "apps"],
  },
  {
    id: "monitor",
    label: "Site monitor",
    hint: "Re-check your live sites each week",
    to: "/watchtower",
    look: "sunrise",
    cue: "I’ll keep an eye out and tell you if something slips.",
    group: "more",
    keywords: ["watchtower", "weekly", "monitor"],
  },
  {
    id: "how-it-works",
    label: "How it works",
    hint: "A two-minute tour with Reverie",
    to: "/field-guide",
    look: "archer",
    cue: "Two minutes, five steps. I’ll walk you through.",
    group: "help",
    keywords: ["help", "guide", "field guide", "tour"],
  },
  {
    id: "walkthrough",
    label: "Walkthrough",
    hint: "A guided first session, step by step",
    to: "/welcome",
    look: "kite",
    cue: "Let’s make your first page together.",
    group: "help",
    keywords: ["welcome", "tutorial", "onboarding"],
  },
  {
    id: "about-reverie",
    label: "About Reverie",
    hint: "Meet your guide and her many looks",
    to: "/reverie",
    look: "reader",
    cue: "Hello! I’m Reverie. Come see my wardrobe.",
    group: "help",
    keywords: ["cat", "guide", "mascot", "wardrobe"],
  },
  {
    id: "privacy",
    label: "Privacy",
    hint: "What stays in your browser and what doesn’t",
    to: "/privacy",
    look: "reader",
    cue: "Your designs stay in this browser unless you choose otherwise.",
    group: "help",
    keywords: ["data", "privacy", "policy"],
  },
];

export const STEP_MODULES = APP_MODULES.filter((m) => m.group === "steps");

export function appModule(id: string): AppModule {
  const found = APP_MODULES.find((m) => m.id === id);
  if (!found) throw new Error(`Unknown module: ${id}`);
  return found;
}

/**
 * Search for a home-route module. Absent keys are written as `undefined` so a
 * link to Plan clears any open studio view instead of inheriting it.
 */
export function homeSearch(module: AppModule): GardenSearch {
  return { view: module.search?.view, panel: module.search?.panel } as GardenSearch;
}
