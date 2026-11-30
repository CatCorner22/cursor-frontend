import { describe, expect, it } from "vitest";
// The browser audit is plain JavaScript. This test imports that file rather than a second copy.
// @ts-expect-error no declaration file for the audit script
import { frozenFileFindings } from "../../scripts/audit/frozen-file.mjs";

type FrozenFinding = { id: string; status: string; measured: string };

describe("frozen file checks", () => {
  it("holds a page that names its fact and refuses a conformance claim", () => {
    const findings = frozenFileFindings(
      '<p class="task">Find the price.</p><p class="answer"><span class="answer-value">$86</span></p>',
      "This is not a WCAG 2.2 AA conformance claim.",
    ) as FrozenFinding[];
    expect(findings.map((finding) => [finding.id, finding.status])).toEqual([
      ["no-script", "holds"],
      ["conformance-wording", "holds"],
      ["task-fact", "holds"],
    ]);
  });

  it("fails a script and a conformance sentence", () => {
    const findings = frozenFileFindings(
      "<script>bad()</script>",
      "This page meets WCAG 2.2 AA.",
    ) as FrozenFinding[];
    expect(findings.find((finding) => finding.id === "no-script")?.status).toBe("fails");
    expect(findings.find((finding) => finding.id === "conformance-wording")?.status).toBe("fails");
  });
});
