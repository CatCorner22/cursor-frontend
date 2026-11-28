import { auth, defineMcp } from "@lovable.dev/mcp-js";
import getVision from "./tools/get-vision";
import checkPage from "./tools/check-page";
import healVibeCode from "./tools/heal-vibe-code";
import compileOklchPalette from "./tools/compile-oklch-palette";
import generateStarterKit from "./tools/generate-starter-kit";

// Vite inlines the stable ref; the published SUPABASE_URL may be a proxy.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "focus",
  title: "Focus",
  version: "0.1.0",
  instructions:
    "Focus design tools. Read the person's design Vision before building, follow it exactly, then measure the built page and fix what it reports before showing the result. You can also repair AI-written UI code, build an accessible color palette, and get a React starter locked to the design, all free and without AI.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
    requireOAuthClientClaim: true,
  }),
  tools: [getVision, checkPage, healVibeCode, compileOklchPalette, generateStarterKit],
});
