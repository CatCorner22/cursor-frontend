import { useMemo, useState } from "react";
import { Check, Clipboard, Download, Sparkles, Wrench } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/exportPack";
import {
  auditAndRescueVibeCode,
  MAX_VIBE_SOURCE_LENGTH,
  SAMPLE_VIBE_SLOP_SNIPPET,
} from "@/lib/vibe-code-rescue";

export function VibeCodeSurgeonPanel() {
  const [code, setCode] = useState("");
  const [submitted, setSubmitted] = useState("");

  const rescue = useMemo(
    () => (submitted.trim() ? auditAndRescueVibeCode(submitted) : null),
    [submitted],
  );

  const runSurgeon = (nextCode = code) => {
    if (!nextCode.trim()) return;
    setSubmitted(nextCode.slice(0, MAX_VIBE_SOURCE_LENGTH));
  };

  const loadSample = () => {
    setCode(SAMPLE_VIBE_SLOP_SNIPPET);
    setSubmitted(SAMPLE_VIBE_SLOP_SNIPPET);
  };

  const copyHealed = async () => {
    if (!rescue) return;
    try {
      await navigator.clipboard.writeText(rescue.healedCode);
      toast.success("Healed component code copied");
    } catch {
      toast.error("Clipboard unavailable. Copy directly from the healed output box.");
    }
  };

  const downloadTokens = () => {
    if (!rescue) return;
    downloadBlob(
      new Blob([rescue.companionTokensCss], { type: "text/css" }),
      "focus-vibe-tokens.css",
    );
  };

  return (
    <section aria-labelledby="vibe-surgeon-title" className="mt-16 border-t border-border pt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2 flex items-center gap-2">
            <Wrench size={14} aria-hidden="true" /> Vibe-code surgeon · JSX, TSX &amp; Tailwind
          </p>
          <h2 id="vibe-surgeon-title" className="font-display text-2xl sm:text-3xl">
            Repair AI-generated Tailwind &amp; React components locally.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Paste JSX or Tailwind markup from Replit, Cursor, Lovable, or v0. Focus detects 12
            signature UI/UX defects and deterministically repairs focus rings, 44px tap targets,
            concentric radii, motion guards, and perceptual OKLCH contrast—with zero network calls.
          </p>
        </div>
        <Button type="button" variant="outline" className="min-h-11" onClick={loadSample}>
          <Sparkles size={15} aria-hidden="true" /> Load AI vibe-code sample
        </Button>
      </div>

      <div className="space-y-4">
        <label htmlFor="vibe-surgeon-input" className="block text-sm font-medium">
          Component JSX or Tailwind HTML
        </label>
        <textarea
          id="vibe-surgeon-input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={9}
          spellCheck={false}
          maxLength={MAX_VIBE_SOURCE_LENGTH}
          placeholder='export function Card() { return (<div className="rounded-3xl p-6 ...">...</div>); }'
          className="block w-full rounded-xl border border-border bg-card px-4 py-3 font-mono text-xs leading-6"
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            className="min-h-11"
            disabled={!code.trim()}
            onClick={() => runSurgeon()}
          >
            Diagnose &amp; heal vibe code
          </Button>
          {submitted && (
            <Button
              type="button"
              variant="ghost"
              className="min-h-11"
              onClick={() => {
                setCode("");
                setSubmitted("");
              }}
            >
              Reset surgeon
            </Button>
          )}
        </div>
      </div>

      {rescue && (
        <div className="mt-8 space-y-6 rounded-xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div className="flex flex-wrap items-center gap-6 font-mono text-sm tabular-nums">
              <span>
                Before: <strong>{rescue.beforeScore}/100</strong> ({rescue.findings.length} defects)
              </span>
              <span>
                After deterministic heal: <strong>{rescue.afterScore}/100</strong> (
                {rescue.appliedFixes.length} auto-repaired, {rescue.remainingFindings.length} need
                human edits)
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => void copyHealed()}>
                <Clipboard size={14} aria-hidden="true" /> Copy healed code
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={downloadTokens}>
                <Download size={14} aria-hidden="true" /> Download focus-vibe-tokens.css
              </Button>
            </div>
          </div>

          {rescue.appliedFixes.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Applied deterministic repairs
              </h3>
              <ul className="space-y-1.5 text-xs leading-relaxed">
                {rescue.appliedFixes.map((fix) => (
                  <li key={fix} className="flex items-start gap-2">
                    <Check size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{fix}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {rescue.findings.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Detected vibe-coding UI/UX findings
              </h3>
              <ul className="divide-y divide-border border-y border-border text-xs">
                {rescue.findings.map((item) => (
                  <li key={`${item.ruleId}-${item.line}`} className="py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium">
                        Line {item.line} · {item.title}
                      </span>
                      <span className="font-mono text-muted-foreground">
                        {item.pillar.toUpperCase()} ·{" "}
                        {item.autoFixed ? "Auto-repaired" : "Owner decision needed"}
                      </span>
                    </div>
                    <p className="mt-1 text-muted-foreground">{item.measured}</p>
                    {!item.autoFixed && <p className="mt-1 font-medium">Next: {item.fix}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="vibe-surgeon-output" className="block text-xs font-medium">
              Healed JSX / Tailwind output (pair with focus-vibe-tokens.css)
            </label>
            <textarea
              id="vibe-surgeon-output"
              readOnly
              rows={9}
              value={rescue.healedCode}
              className="block w-full rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-xs leading-6"
            />
          </div>
        </div>
      )}
    </section>
  );
}
