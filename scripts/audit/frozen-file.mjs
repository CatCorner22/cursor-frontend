/** Checks a downloaded file can make before a person reviews it. Not a conformance claim. */
export function frozenFileFindings(html, readme) {
  const findings = [];
  const hasScript = /<script[\s>]/i.test(html);
  findings.push({
    id: "no-script",
    status: hasScript ? "fails" : "holds",
    measured: hasScript ? "A script element is present." : "No script element.",
  });
  if (typeof readme !== "string") {
    findings.push({
      id: "conformance-wording",
      status: "could-not-measure",
      measured: "No README was beside the file.",
    });
  } else if (/meets WCAG 2\.2 AA/i.test(readme)) {
    findings.push({
      id: "conformance-wording",
      status: "fails",
      measured: "The README can be read as a WCAG 2.2 AA conformance claim.",
    });
  } else if (!readme.includes("not a WCAG 2.2 AA conformance claim")) {
    findings.push({
      id: "conformance-wording",
      status: "fails",
      measured: "The README does not name the limit of the contrast check.",
    });
  } else {
    findings.push({
      id: "conformance-wording",
      status: "holds",
      measured: "The README refuses a WCAG 2.2 AA conformance claim.",
    });
  }
  const task = html.match(/class="task">([^<]+)/);
  const answer = html.match(/class="answer-value">([^<]+)/);
  if (!task && !answer) {
    findings.push({
      id: "task-fact",
      status: "could-not-measure",
      measured: "This file has no owner task sentence and no separate answer fact.",
    });
  } else if (task && !task[1].trim()) {
    findings.push({ id: "task-fact", status: "fails", measured: "The task element is empty." });
  } else if (answer && !html.includes(answer[1])) {
    findings.push({ id: "task-fact", status: "fails", measured: "The answer fact is missing." });
  } else {
    findings.push({
      id: "task-fact",
      status: "holds",
      measured: answer ? answer[1] : task[1],
    });
  }
  return findings;
}
