import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { rolldown } from "/home/antigravity/AG-FrontEnd/node_modules/rolldown/dist/index.mjs";
import { runAudit } from "/home/antigravity/AG-FrontEnd/scripts/north-star-audit.mjs";
import { parseArgs } from "/home/antigravity/AG-FrontEnd/scripts/audit/options.mjs";

const root = "/home/antigravity/AG-FrontEnd";
const work = await mkdtemp(join(tmpdir(), "ag-authored-verify-"));

try {
  const bundle = await rolldown({
    input: {
      authored: join(root, "src/lib/authored-page.ts"),
      design: join(root, "src/lib/design.ts"),
    },
    platform: "node",
  });
  await bundle.write({
    dir: work,
    format: "esm",
    entryFileNames: "[name].mjs",
    chunkFileNames: "[name]-[hash].mjs",
  });
  await bundle.close();

  const { buildAuthoredPage } = await import(pathToFileURL(join(work, "authored.mjs")).href);
  const { normalizeTokens } = await import(pathToFileURL(join(work, "design.mjs")).href);

  const tokens = normalizeTokens({
    bg: "#f6faf9",
    surface: "#ffffff",
    ink: "#14211e",
    muted: "#475854",
    accent: "#326449",
    accentInk: "#ffffff",
    accent2: "#b83b2a",
    headingFont: "Fraunces",
    bodyFont: "Instrument Sans",
    scale: 1.333,
    radius: 12,
    density: "airy",
    buttonStyle: "solid",
    buttonFinish: "gloss",
    card: "glass",
    texture: "glow",
  });

  const content = {
    brand: "Alder Clay Studio",
    headline: "Make your first stoneware bowl, one quiet evening at a time.",
    sub: "Small-group wheel classes in Fremont with clay, glazes, and kiln firing included.",
    cta: "Reserve a wheel seat",
    features: [
      {
        title: "Beginner wheel series",
        body: "Six Tuesday evenings with eight wheels and personal guidance at every step.",
      },
      {
        title: "Open kiln studio",
        body: "Flexible bench hours, stoneware glazes, and cone-6 firing included.",
      },
    ],
    metrics: [
      { value: "8 wheels", label: "Maximum students per cohort" },
      { value: "Cone 6", label: "Food-safe stoneware firing" },
    ],
    plans: [
      {
        name: "Six-week evening wheel",
        price: "$240",
        detail: "Includes 25 lbs of stoneware clay, glazes, and firing.",
      },
      {
        name: "Weekend open bench",
        price: "$95 / mo",
        detail: "Unlimited Saturday and Sunday studio bench access.",
      },
    ],
    faqs: [
      {
        question: "Do beginners need prior wheel experience?",
        answer: "None at all. Aprons, trimming tools, and step-by-step coaching are provided.",
      },
    ],
    quote: "Calm teachers, warm light, and bowls we use every morning.",
  };

  for (const composition of ["studio", "editorial", "product", "showcase", "journal"]) {
    const built = buildAuthoredPage(tokens, content, {
      composition,
      actionUrl: "https://alderclay.test/classes",
    });
    const htmlPath = join(work, `${composition}.html`);
    const outDir = join(work, `audit-${composition}`);
    await writeFile(htmlPath, built.html);
    const report = await runAudit(
      parseArgs(["--file", htmlPath, "--out", outDir, "--settle-ms", "200"]),
    );
    console.log(
      `[COMPOSITION ${composition}] scenarios=${report.summary.scenarioCount} failures=${report.summary.failureCount}`,
    );
    if (report.summary.failureCount > 0) {
      for (const s of report.scenarios) {
        for (const f of s.findings.filter((x) => x.status === "fails")) {
          console.error(`  FAIL in ${s.id}:`, f);
        }
      }
      process.exitCode = 1;
    }
  }
} finally {
  await rm(work, { recursive: true, force: true });
}
