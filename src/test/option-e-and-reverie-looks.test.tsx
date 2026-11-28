import { readFileSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const navigate = vi.fn();
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    search,
    children,
    className,
    onClick,
  }: {
    to: string;
    search?: Record<string, string | undefined>;
    children: ReactNode;
    className?: string;
    onClick?: () => void;
  }) => {
    const query = Object.entries(search ?? {}).filter(([, v]) => v !== undefined) as [
      string,
      string,
    ][];
    return (
      <a
        href={to + (query.length ? `?${new URLSearchParams(query)}` : "")}
        className={className}
        onClick={onClick}
      >
        {children}
      </a>
    );
  },
  useNavigate: () => navigate,
  createFileRoute: () => (options: object) => ({ options }),
}));
vi.mock("@/components/HostedBoundary", () => ({ useHostedSession: () => null }));
vi.mock("@/hooks/useSession", () => ({ useUser: () => null }));
vi.mock("@/lib/runtime-config", () => ({ hasCloudBackend: () => false }));

import { AppHeader } from "@/components/AppHeader";
import { isJumpShortcut } from "@/components/CommandMenu";
import { AboutReverie } from "@/routes/reverie";
import { APP_MODULES, STEP_MODULES, appModule, homeSearch } from "@/lib/app-modules";
import { REVERIE_LOOKS, REVERIE_LOOK_IDS } from "@/lib/reverie-looks";
import { buildAuthoredPage, DEFAULT_PAGE_OPTIONS } from "@/lib/authored-page";
import { normalizeTokens, type Content } from "@/lib/design";

const RETIRED_JARGON = /\b(Vision|Target|Telescope|Horizon|Stratosphere|Garden|Quality lab)\b/;

function pngSize(file: string) {
  const bytes = readFileSync(path.resolve(__dirname, "../../public", `.${file}`));
  expect(bytes.subarray(1, 4).toString("latin1")).toBe("PNG");
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

beforeEach(() => {
  navigate.mockReset();
  // cmdk measures its list; jsdom has no layout engine.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView ??= () => {};
});

describe("Option E plain-verb modules", () => {
  it("names the five steps and Saved with self-evident verbs", () => {
    expect(STEP_MODULES.map((m) => m.label)).toEqual([
      "Plan",
      "Design",
      "Refine",
      "Check",
      "Download",
      "Saved",
    ]);
  });

  it("retires the mixed space, optometry and sports jargon from every label and hint", () => {
    for (const m of APP_MODULES) {
      expect(m.label).not.toMatch(RETIRED_JARGON);
      expect(m.hint).not.toMatch(RETIRED_JARGON);
      expect(m.cue).not.toMatch(RETIRED_JARGON);
      expect(m.hint.length).toBeLessThanOrEqual(60);
    }
    expect(new Set(APP_MODULES.map((m) => m.id)).size).toBe(APP_MODULES.length);
  });

  it("keeps existing URLs so bookmarks still work", () => {
    expect(appModule("refine")).toMatchObject({
      to: "/",
      search: { view: "studio", panel: "stratosphere" },
    });
    expect(appModule("download").to).toBe("/target");
    expect(appModule("check").to).toBe("/quality");
    expect(appModule("saved").to).toBe("/library");
    expect(homeSearch(appModule("plan"))).toEqual({ view: undefined, panel: undefined });
    expect(Object.keys(homeSearch(appModule("plan")))).toEqual(["view", "panel"]);
  });

  it("renders the numbered steps, Saved, More, Help and the jump button in the header", () => {
    render(<AppHeader />);
    const steps = screen.getByRole("list", { name: "Steps" });
    const links = within(steps).getAllByRole("link");
    expect(links.map((a) => a.textContent)).toEqual([
      "1Plan",
      "2Design",
      "3Refine",
      "4Check",
      "5Download",
    ]);
    expect(links[1]).toHaveAttribute("href", "/?view=studio");
    expect(links[2]).toHaveAttribute("href", "/?view=studio&panel=stratosphere");
    expect(screen.getByRole("link", { name: "Saved" })).toHaveAttribute("href", "/library");
    expect(screen.getByText("More")).toBeInTheDocument();
    expect(screen.getByText("Help")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Jump to a screen" })).toHaveAttribute(
      "aria-keyshortcuts",
      "Control+K Meta+K",
    );
    expect(document.body.textContent).not.toMatch(/Your journey|My designs|Tools/);
  });
});

describe("Jump menu (Cmd/Ctrl+K)", () => {
  it("recognises the shortcut without hijacking other key combinations", () => {
    const key = (k: string, extra: Partial<KeyboardEvent> = {}) =>
      ({
        key: k,
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        shiftKey: false,
        ...extra,
      }) as KeyboardEvent;
    expect(isJumpShortcut(key("k", { metaKey: true }))).toBe(true);
    expect(isJumpShortcut(key("K", { ctrlKey: true }))).toBe(true);
    expect(isJumpShortcut(key("k"))).toBe(false);
    expect(isJumpShortcut(key("k", { ctrlKey: true, shiftKey: true }))).toBe(false);
    expect(isJumpShortcut(key("j", { metaKey: true }))).toBe(false);
  });

  it("opens with Ctrl+K, finds a screen by everyday words, and navigates", async () => {
    render(<AppHeader />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await act(async () => {
      fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    });
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Where would you like to go?")).toBeInTheDocument();
    for (const m of APP_MODULES) expect(within(dialog).getByText(m.label)).toBeInTheDocument();
    const input = within(dialog).getByRole("combobox");
    await act(async () => {
      fireEvent.change(input, { target: { value: "colors" } });
    });
    expect(within(dialog).getByText("Refine")).toBeInTheDocument();
    expect(within(dialog).queryByText("Saved")).not.toBeInTheDocument();
    await act(async () => {
      fireEvent.click(within(dialog).getByText("Refine"));
    });
    expect(navigate).toHaveBeenCalledWith({
      to: "/",
      search: { view: "studio", panel: "stratosphere" },
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("navigates to non-home screens by path", async () => {
    render(<AppHeader />);
    fireEvent.click(screen.getByRole("button", { name: "Jump to a screen" }));
    const dialog = await screen.findByRole("dialog");
    await act(async () => {
      fireEvent.click(within(dialog).getByText("Download"));
    });
    expect(navigate).toHaveBeenCalledWith({ to: "/target" });
  });
});

describe("Reverie's looks", () => {
  it("has eleven distinct looks whose artwork exists with the declared size", () => {
    expect(REVERIE_LOOK_IDS).toHaveLength(11);
    expect(new Set(REVERIE_LOOK_IDS.map((id) => REVERIE_LOOKS[id].src)).size).toBe(11);
    for (const id of REVERIE_LOOK_IDS) {
      const look = REVERIE_LOOKS[id];
      expect(look.src).toMatch(/^\/brand\/looks\/[a-z]+\.png$/);
      expect(pngSize(look.src)).toEqual({ width: look.width, height: look.height });
      expect(Math.max(look.width, look.height)).toBeLessThanOrEqual(440);
    }
  });

  it("gives every step its own look and uses only known looks", () => {
    const stepLooks = STEP_MODULES.map((m) => m.look);
    expect(new Set(stepLooks).size).toBe(stepLooks.length);
    for (const m of APP_MODULES) expect(REVERIE_LOOKS[m.look]).toBeDefined();
  });

  it("shows her wardrobe on About Reverie with real text for each look", () => {
    render(<AboutReverie />);
    const wardrobe = screen.getByRole("heading", { name: "My wardrobe" }).closest("section")!;
    const items = within(wardrobe).getAllByRole("listitem");
    expect(items).toHaveLength(11);
    expect(within(wardrobe).getByRole("heading", { name: "Painter" })).toBeInTheDocument();
    expect(within(wardrobe).getAllByText(/Spot me in:/).length).toBeGreaterThanOrEqual(6);
    for (const img of wardrobe.querySelectorAll("img")) {
      expect(img).toHaveAttribute("alt", "");
      expect(img).toHaveAttribute("width");
      expect(img).toHaveAttribute("height");
    }
    expect(screen.getByText(/I never appear on the pages you make/)).toBeInTheDocument();
  });

  it("never enters a customer's exported page", () => {
    const content: Content = {
      brand: "Still Studio",
      headline: "Spaces for everyday life.",
      sub: "Architecture and interiors for homes and small businesses.",
      cta: "Discuss your project",
      features: [{ title: "Homes", body: "New spaces and renovations." }],
      quote: "",
    };
    for (const composition of ["studio", "editorial", "product", "showcase", "journal"] as const) {
      const result = buildAuthoredPage(normalizeTokens({}), content, {
        ...DEFAULT_PAGE_OPTIONS,
        actionUrl: "https://example.com/contact",
        composition,
      });
      for (const text of [result.html, ...Object.values(result.files)]) {
        expect(text).not.toMatch(/brand\/looks|Reverie|reverie-look/);
      }
    }
  });
});
