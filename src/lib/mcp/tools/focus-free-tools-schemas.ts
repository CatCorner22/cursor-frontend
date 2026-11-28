// Zod input schemas for Focus's free, deterministic MCP tools. Kept separate from
// the tool logic so tool definitions stay light (logic is dynamically imported).
import { z } from "zod";

export const MAX_HEAL_CODE_LENGTH = 200_000;
export const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const hex = (what: string) =>
  z
    .string()
    .regex(HEX_COLOR_RE, `${what} must be a 6-digit hex color like #1a2b3c.`)
    .describe(`${what} as a 6-digit hex color, like #1a2b3c.`);

/** Starter kits Focus can generate. Adding a framework is one entry here plus one in `STARTER_KITS`. */
export const STARTER_FRAMEWORKS = ["react", "astro"] as const;
export type StarterFramework = (typeof STARTER_FRAMEWORKS)[number];

export const healVibeCodeShape = {
  code: z
    .string()
    .min(1)
    .max(MAX_HEAL_CODE_LENGTH)
    .describe("JSX, TSX, or HTML with Tailwind classes to repair (up to 200,000 characters)."),
  filename: z
    .string()
    .max(200)
    .optional()
    .describe("Optional file name, like Hero.tsx, used only to label the result."),
};

export const compileOklchPaletteShape = {
  ink: hex("Main text color"),
  background: hex("Page background color"),
  accent: hex("Button and link color"),
  surface: hex("Card color").optional(),
};

export const generateStarterKitShape = {
  ink: hex("Main text color"),
  background: hex("Page background color"),
  accent: hex("Button and link color"),
  brand: z.string().max(80).optional().describe("Brand or project name."),
  headline: z.string().max(200).optional().describe("Main headline for the starter page."),
  framework: z
    .enum(STARTER_FRAMEWORKS)
    .default("react")
    .describe("Starter framework: react (React 19 + Vite) or astro (Astro 5, zero client JS)."),
};

export const healVibeCodeInput = z.object(healVibeCodeShape);
export const compileOklchPaletteInput = z.object(compileOklchPaletteShape);
export const generateStarterKitInput = z.object(generateStarterKitShape);

export type HealVibeCodeInput = z.infer<typeof healVibeCodeInput>;
export type CompileOklchPaletteInput = z.infer<typeof compileOklchPaletteInput>;
export type GenerateStarterKitInput = z.input<typeof generateStarterKitInput>;
