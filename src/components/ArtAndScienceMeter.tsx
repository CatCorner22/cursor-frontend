import { useMemo } from "react";
import { Sparkles, FlaskConical, Palette, Wand2 } from "lucide-react";
import type { Content, Tokens } from "@/lib/design";
import type { PageSettings } from "@/lib/page-settings";
import {
  evaluateArtAndScience,
  splitRepeatedSubhead,
  type PillarDimension,
} from "@/lib/art-and-science";
import { Button } from "@/components/ui/button";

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
  onSettings,
  onContent,
}: {
  tokens: Tokens;
  content: Content;
  settings: PageSettings;
  onSettings: (settings: PageSettings) => void;
  onContent: (content: Content) => void;
}) {
  const report = useMemo(
    () =>
      evaluateArtAndScience(tokens, content, {
        composition: settings.composition,
        actionUrl: settings.actionUrl,
      }),
    [tokens, content, settings.composition, settings.actionUrl],
  );

  const hasRepeatedLead = report.copyIssues.some((issue) => issue.id === "repeated-lead");
  const layoutOutOfSync =
    report.art.find((d) => d.id === "compositional-sync")?.status !== "strong";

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

        {(hasRepeatedLead || layoutOutOfSync) && (
          <div className="flex flex-wrap gap-2">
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
