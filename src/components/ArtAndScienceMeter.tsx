import { useId, useMemo, useState } from "react";
import { Sparkles, Eye, FlaskConical, Moon, Palette, Sun, Wand2 } from "lucide-react";
import type { Content, Tokens } from "@/lib/design";
import type { Purpose } from "@/lib/engine";
import type { PageSettings } from "@/lib/page-settings";
import {
  evaluateArtAndScience,
  splitRepeatedSubhead,
  type PillarDimension,
} from "@/lib/art-and-science";
import { auditCvdPalette } from "@/lib/cvd-and-gamut";
import { compileColorScale } from "@/lib/oklch-scale";
import { healVibeDesign, synthesizePolarityTwin, type RepairStep } from "@/lib/ui-self-healer";
import { Button } from "@/components/ui/button";

function ColorBlindCheck({ tokens }: { tokens: Tokens }) {
  const headingId = useId();
  const cvd = useMemo(
    () =>
      auditCvdPalette({
        ink: tokens.ink,
        background: tokens.bg,
        accent: tokens.accent,
        surface: tokens.surface,
        muted: tokens.muted,
      }),
    [tokens.ink, tokens.bg, tokens.accent, tokens.surface, tokens.muted],
  );
  return (
    <section aria-labelledby={headingId} className="space-y-2" data-testid="color-blind-check">
      <h3 id={headingId} className="flex items-center gap-1.5 font-medium text-foreground">
        <Eye size={14} aria-hidden="true" />
        Color-blind check
      </h3>
      <p className="leading-relaxed text-muted-foreground">
        How your text and accent read for people who see color differently. About 8% of men and 0.5%
        of women have some red-green difference.
      </p>
      <ul className="space-y-2">
        {cvd.simulations.map((sim) => (
          <li
            key={sim.type}
            className="flex items-start gap-2.5 rounded border border-border bg-card p-2.5"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-12 shrink-0 items-center justify-center gap-1 rounded border border-border text-[11px] font-semibold"
              style={{ background: sim.palette.background, color: sim.palette.ink }}
            >
              Aa
              <span
                className="inline-block size-2.5 rounded-full"
                style={{ background: sim.palette.accent }}
              />
            </span>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium text-foreground">{sim.label}</span>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-medium ${
                    sim.pass
                      ? "border-border bg-secondary text-secondary-foreground"
                      : "border-destructive/40 bg-destructive/10 text-destructive"
                  }`}
                >
                  {sim.pass ? "Pass" : "Needs attention"}
                </span>
              </div>
              <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                Text {sim.checks[0]?.ratio.toFixed(2)}:1 · accent vs text ΔE{" "}
                {sim.accentInkDeltaE.toFixed(2)}
              </p>
              {sim.issues.map((issue) => (
                <p key={issue} className="leading-relaxed text-foreground">
                  {issue.replace(`${sim.label}: `, "")}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {cvd.suggestions.length > 0 && (
        <ul className="list-disc space-y-1 pl-4 text-foreground">
          {cvd.suggestions.map((tip) => (
            <li key={tip} className="leading-relaxed">
              {tip}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StatusBadge({ status }: { status: PillarDimension["status"] }) {
  const label = status === "strong" ? "Strong" : status === "watch" ? "Refine" : "Needs attention";
  const tone =
    status === "strong"
      ? "border-border bg-secondary text-secondary-foreground"
      : status === "watch"
        ? "border-border bg-muted text-foreground"
        : "border-destructive/40 bg-destructive/10 text-destructive";
  return (
    <span className={` shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-medium ${tone}`}>
      {label}
    </span>
  );
}

export function ArtAndScienceMeter({
  tokens,
  content,
  settings,
  purpose,
  onSettings,
  onContent,
  onTokens,
  onHeal,
}: {
  tokens: Tokens;
  content: Content;
  settings: PageSettings;
  purpose?: Purpose;
  onSettings: (settings: PageSettings) => void;
  onContent: (content: Content) => void;
  onTokens?: (tokens: Tokens) => void;
  onHeal?: (patch: { tokens: Tokens; content: Content; settings: PageSettings }) => void;
}) {
  const [lastLedger, setLastLedger] = useState<RepairStep[]>([]);

  const report = useMemo(
    () =>
      evaluateArtAndScience(tokens, content, {
        composition: settings.composition,
        actionUrl: settings.actionUrl,
      }),
    [tokens, content, settings.composition, settings.actionUrl],
  );

  const polarity = useMemo(() => compileColorScale(tokens).polarity, [tokens]);
  const healPreview = useMemo(
    () => healVibeDesign(tokens, content, settings, purpose),
    [tokens, content, settings, purpose],
  );

  const hasRepeatedLead = report.copyIssues.some((issue) => issue.id === "repeated-lead");
  const layoutOutOfSync =
    report.art.find((d) => d.id === "compositional-sync")?.status !== "strong";
  const canMutateTokens = Boolean(onHeal || onTokens);

  const applyHeal = () => {
    if (!healPreview.changed) return;
    setLastLedger(healPreview.ledger);
    if (onHeal) {
      onHeal({
        tokens: healPreview.tokens,
        content: healPreview.content,
        settings: healPreview.settings,
      });
      return;
    }
    if (onTokens) onTokens(healPreview.tokens);
    if (healPreview.content.sub !== content.sub) onContent(healPreview.content);
    if (healPreview.settings.composition !== settings.composition) onSettings(healPreview.settings);
  };

  const flipPolarity = () => {
    const twin = synthesizePolarityTwin(tokens);
    if (onTokens) onTokens(twin);
    else if (onHeal) onHeal({ tokens: twin, content, settings });
  };

  return (
    <details className="border-t border-border pt-3" data-testid="art-and-science-lens">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 text-xs font-medium">
        <span className="inline-flex items-center gap-2">
          <Sparkles size={15} aria-hidden="true" />
          <span>Art &amp; science balance</span>
        </span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          Science {report.scienceScore} · Art {report.artScore}
        </span>
      </summary>
      <div className="space-y-4 pt-3 pb-1 text-xs">
        <p className="leading-relaxed text-muted-foreground">{report.summary}</p>

        {(canMutateTokens || hasRepeatedLead || layoutOutOfSync) && (
          <div className="flex flex-wrap gap-2">
            {canMutateTokens && healPreview.changed && (
              <Button type="button" size="sm" onClick={applyHeal}>
                <Wand2 size={14} />
                Auto-heal {healPreview.ledger.length}{" "}
                {healPreview.ledger.length === 1 ? "measured issue" : "measured issues"}
              </Button>
            )}
            {canMutateTokens && (
              <Button type="button" size="sm" variant="outline" onClick={flipPolarity}>
                {polarity === "light" ? <Moon size={14} /> : <Sun size={14} />}
                Switch to {polarity === "light" ? "dark" : "light"} twin
              </Button>
            )}
            {hasRepeatedLead && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onContent(splitRepeatedSubhead(content))}
              >
                <Wand2 size={14} />
                Trim repeated opening sentence
              </Button>
            )}
            {layoutOutOfSync && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onSettings({ ...settings, composition: report.recommendedComposition })
                }
              >
                <Wand2 size={14} />
                Use matching {report.recommendedComposition} composition
              </Button>
            )}
          </div>
        )}

        {lastLedger.length > 0 && (
          <div
            className="space-y-1.5 rounded border border-border bg-muted/40 p-2.5"
            data-testid="self-heal-ledger"
          >
            <p className="font-medium text-foreground">
              Bounded self-heal receipt ({lastLedger.length}{" "}
              {lastLedger.length === 1 ? "repair" : "repairs"} applied)
            </p>
            <ul className="space-y-1 text-muted-foreground">
              {lastLedger.map((step) => (
                <li key={`${step.round}-${step.ruleId}-${step.field}`} className="leading-relaxed">
                  <span className="font-mono text-foreground">
                    R{step.round} · {step.field}
                  </span>
                  : {step.reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-2">
          <p className="flex items-center gap-1.5 font-medium text-foreground">
            <FlaskConical size={14} aria-hidden="true" />
            Science — perceptual &amp; usability measurements ({report.scienceScore}/100)
          </p>
          <ul className="space-y-2">
            {report.science.map((item) => (
              <li key={item.id} className="rounded border border-border bg-card p-2.5 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-foreground">{item.label}</span>
                  <StatusBadge status={item.status} />
                </div>
                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {item.measured}
                </p>
                {item.fix && <p className="leading-relaxed text-foreground">{item.fix}</p>}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="flex items-center gap-1.5 font-medium text-foreground">
            <Palette size={14} aria-hidden="true" />
            Art — tonal atmosphere, voice &amp; editorial craft ({report.artScore}/100)
          </p>
          <ul className="space-y-2">
            {report.art.map((item) => (
              <li key={item.id} className="rounded border border-border bg-card p-2.5 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-foreground">{item.label}</span>
                  <StatusBadge status={item.status} />
                </div>
                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {item.measured}
                </p>
                {item.fix && <p className="leading-relaxed text-foreground">{item.fix}</p>}
              </li>
            ))}
          </ul>
        </div>

        <ColorBlindCheck tokens={tokens} />

        {report.copyIssues.length > 0 && (
          <div className="space-y-1.5 rounded border border-border bg-muted/40 p-2.5">
            <p className="font-medium text-foreground">Reverie’s writing notes</p>
            <ul className="space-y-1.5 text-muted-foreground">
              {report.copyIssues.map((issue) => (
                <li key={`${issue.id}-${issue.field}`} className="leading-relaxed">
                  <strong className="text-foreground">{issue.detail}</strong> {issue.suggestion}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </details>
  );
}
