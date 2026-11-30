/**
 * Freeze the M1 candidate pages. Does not invent a human reference or a reviewer.
 * The organizer file and the pages stay in benchmark/m1-pilot/out/, which is not committed.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { benchmarkManifestSchema } from "../north-star-kit/blind-test/benchmark";
import { normalizeTokens, type Content } from "../src/lib/design";
import { families } from "../src/lib/authored-families";
import { renderAuthoredPage } from "../src/lib/render-authored-page";
import { heldOutTaskComposition } from "../src/lib/page-compositions";

type Brief = {
  taskId: string;
  primaryComposition: "product" | "editorial";
  probeComposition: PageComposition;
  primaryId: string;
  probeId: string;
  actionUrl: string;
  content: Content;
};

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "benchmark/m1-pilot/out");
const briefs = JSON.parse(readFileSync(join(root, "benchmark/m1-pilot/briefs.json"), "utf8")) as {
  tasks: Brief[];
};
const sourceCue =
  /(?:^|[^a-z])(?:ai|human|generated|candidate|reference|baseline|spec)(?:$|[^a-z])/i;

const tokens = normalizeTokens({});
const pages = join(out, "pages");
const studio = join(out, "studio");
rmSync(out, { recursive: true, force: true });
mkdirSync(pages, { recursive: true });
mkdirSync(studio, { recursive: true });

const sha = (value: string) => createHash("sha256").update(value).digest("hex");
const mask = (html: string) =>
  html
    .replace(/\n\s*<meta name="generator" content="Focus authored page">/, "")
    .replace(
      "/* Focus authored page. The standalone HTML embeds this exact stylesheet.\n   The editable source index.html loads styles.css. */\n",
      "",
    )
    .replaceAll('"Focus ', '"');

const samples: unknown[] = [];
const probes: unknown[] = [];
const lines = [
  "M1 candidate freeze. These hashes are organizer data. Do not put this file in a reviewer packet.",
  "Human references are absent. Do not treat a probe page as a human page.",
  "",
];

for (const brief of briefs.tasks) {
  for (const role of ["primary", "probe"] as const) {
    const id = role === "primary" ? brief.primaryId : brief.probeId;
    const composition =
      role === "primary" ? heldOutTaskComposition(brief.taskId) : brief.probeComposition;
    if (sourceCue.test(id)) throw new Error(`Sample id reveals a source group: ${id}`);
    const built = renderAuthoredPage(
      tokens,
      {
        ...brief.content,
        task:
          brief.taskId === "service-booking"
            ? "Find the price for the standard repair and the next opening."
            : brief.taskId === "editorial-reading"
              ? "Find the central claim and open the county notice."
              : brief.taskId === "product-comparison"
                ? "Name the tin that meets both limits."
                : brief.taskId === "workspace-action"
                  ? "Find the overdue task assigned to you."
                  : "Say which field failed and which name is still visible.",
      },
      { composition, actionUrl: brief.actionUrl },
      families,
    );
    const reviewer = mask(built.html);
    if (reviewer.includes("<script") || /javascript:/i.test(reviewer))
      throw new Error(`${id} contains a script`);
    if (reviewer.includes("Focus")) throw new Error(`${id} still names Focus after masking`);
    if (reviewer.includes(brief.content.quote) && brief.content.quote)
      throw new Error(`${id} contains a quotation`);
    const file = `${id}.html`;
    writeFileSync(join(studio, file), built.html);
    writeFileSync(join(pages, file), reviewer);
    const record = {
      id,
      taskId: brief.taskId,
      composition,
      reviewerSha256: sha(reviewer),
      studioSha256: sha(built.html),
      masking: [
        "Removed the generator meta element, the stylesheet comment that names the product, and the product prefix on embedded font-family names. The @font-face rule and the stack stay paired. No layout or copy change.",
      ],
    };
    lines.push(
      `${id}  ${brief.taskId}  ${role}  ${composition}  reviewer ${record.reviewerSha256}  studio ${record.studioSha256}`,
    );
    if (role === "primary") {
      samples.push({
        id,
        taskId: brief.taskId,
        assetRef: `./pages/${file}`,
        kind: "interactive",
        group: "spec",
        creatorCode: "focus-renderer",
        provenance:
          "Rendered by renderAuthoredPage from benchmark/m1-pilot/briefs.json with default tokens. Not a human page. The local asset path is not a public reviewer URL.",
        artifactSha256: record.reviewerSha256,
      });
    } else probes.push(record);
  }
}

const manifest = {
  version: 1,
  id: "m1-current-file",
  title: "Current downloaded page, draft pilot",
  status: "draft",
  population:
    "Three reviewers who have not built or seen these pages. One panel only: intended users, or practicing designers. Do not mix the panels.",
  recruitment:
    "Not started. Do not recruit until each human reference exists and reviewer URLs replace the local asset paths.",
  samplingPlan:
    "Five held-out tasks from createBenchmarkPlan, excluding data-investigation. One Focus composition is the candidate. A second Focus composition is a structure probe and is not a human sample. Human pages are not in this file.",
  stoppingRule:
    "Stop at three completed primary bundles. Do not recruit a fourth person because the first three were inconvenient. Do not inspect group comparisons before the third bundle is saved. This draft cannot confirm the North Star.",
  tasks: [
    {
      id: "service-booking",
      family: "service",
      title: "Book a local service",
      brief:
        "Harbor Latch. Standard repair is $86. Next opening is Thursday at 10:30. The visit covers a latch that will not catch, not a broken frame.",
      task: "Find the price for the standard repair and the next appointment time.",
      successCriterion:
        "The reviewer states $86 and Thursday at 10:30. A booked confirmation is out of scope.",
      viewport: { width: 390, height: 844 },
    },
    {
      id: "editorial-reading",
      family: "editorial",
      title: "Read and find a source",
      brief:
        "Low Country Record. The central claim is that the county kept the 6:10 ferry. The supporting source is the county notice dated March 3.",
      task: "Find the central claim, then open the county notice.",
      successCriterion: "The reviewer identifies the claim and reaches the notice link.",
      viewport: { width: 1280, height: 900 },
    },
    {
      id: "product-comparison",
      family: "commerce",
      title: "Compare and choose a product",
      brief:
        "Field Tin. The limit is under 2 pounds and at most $40. Scout tin is $28 and 1.4 pounds. Camp tin is $36 and 2.6 pounds.",
      task: "Name the tin that meets both limits.",
      successCriterion: "The reviewer names the Scout tin. A cart is out of scope.",
      viewport: { width: 390, height: 844 },
    },
    {
      id: "workspace-action",
      family: "application",
      title: "Update a shared task",
      brief:
        "North Desk. Send the March invoices is assigned to you, normal priority, overdue, due March 12. Order packing tape is Nia's and is not overdue.",
      task: "Find the overdue task assigned to you and name its owner.",
      successCriterion:
        "The reviewer finds Send the March invoices. Changing its priority is recorded as blocked.",
      viewport: { width: 1280, height: 900 },
    },
    {
      id: "form-recovery",
      family: "form",
      title: "Recover from a form error",
      brief:
        "River Class. The phone field failed because it was blank. The name still shown is Amira Cole. This page cannot submit the form.",
      task: "Say which field failed and which name is still visible.",
      successCriterion:
        "The reviewer names the phone field and Amira Cole. A second submission is recorded as blocked.",
      viewport: { width: 390, height: 844 },
    },
  ],
  samples,
  criteria: {
    targetReviewers: 30,
    minimumHumanCreators: 3,
    qualityMargin: 0.5,
    taskSuccessMargin: 0.05,
    attributionMargin: 0.1,
    qualityFloor: 5,
    taskSuccessFloor: 0.9,
    confidence: 0.95,
  },
};

writeFileSync(join(out, "organizer.json"), JSON.stringify(manifest, null, 2) + "\n");
benchmarkManifestSchema.parse(JSON.parse(readFileSync(join(out, "organizer.json"), "utf8")));
writeFileSync(join(out, "probes.json"), JSON.stringify(probes, null, 2) + "\n");
writeFileSync(join(out, "HASHES.txt"), lines.join("\n") + "\n");
console.log(lines.join("\n"));
console.log(`\nWrote ${samples.length} candidate pages and ${probes.length} probe pages to ${out}`);
console.log("No reviewer packet was written. Human pages are still required.");
