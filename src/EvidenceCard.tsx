import { useId } from "react";
import { ageInDays, assess } from "./assess.js";
import type { Evidence, Source, Stance, Strength } from "./types.js";
import { isSafeUrl } from "./validate.js";

export interface EvidenceCardProps {
  evidence: Evidence;
  /** The moment to measure ages against. Defaults to now; pass a fixed date in tests and demos. */
  now?: Date;
  /** Heading level for the claim, so the card fits the page's outline. Default: 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Show context sources too. Default: true. */
  showContext?: boolean;
}

const STRENGTH_LABEL: Record<Strength, string> = {
  strong: "Strong evidence",
  moderate: "Moderate evidence",
  weak: "Weak evidence",
  contested: "Contested",
  none: "No evidence",
};

const STANCE_LABEL: Record<Stance, string> = {
  supports: "Supports",
  contradicts: "Disagrees",
  context: "Context",
};

const STANCE_MARK: Record<Stance, string> = {
  supports: "+",
  contradicts: "−",
  context: "·",
};

const STANCE_ORDER: Record<Stance, number> = { contradicts: 0, supports: 1, context: 2 };

/**
 * Shows why an agent believes something. Disagreeing sources are listed first,
 * because they are what a person most needs to see before approving.
 */
export function EvidenceCard({
  evidence,
  now = new Date(),
  headingLevel = 3,
  showContext = true,
}: EvidenceCardProps) {
  const titleId = useId();
  const result = assess(evidence, now);
  const staleAfter = evidence.staleAfterDays ?? 30;
  const Heading = `h${headingLevel}` as const;

  const listed = evidence.sources
    .filter((s) => showContext || s.stance !== "context")
    .sort((a, b) => STANCE_ORDER[a.stance] - STANCE_ORDER[b.stance]);

  return (
    <section className="ec" data-strength={result.strength} aria-labelledby={titleId}>
      <header className="ec-header">
        <span className="ec-badge" data-strength={result.strength}>
          {STRENGTH_LABEL[result.strength]}
        </span>
        <Heading id={titleId} className="ec-claim">
          {evidence.claim}
        </Heading>
        {evidence.recommendation ? (
          <p className="ec-recommendation">{evidence.recommendation}</p>
        ) : null}
        <p className="ec-summary">{result.summary}</p>
      </header>

      {result.cautions.length > 0 ? (
        <div className="ec-cautions" role="note" aria-label="Check before acting">
          <p className="ec-cautions-title">Check before acting</p>
          <ul>
            {result.cautions.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {listed.length > 0 ? (
        <details className="ec-sources" open={result.strength !== "strong"}>
          <summary>{listed.length === 1 ? "1 source" : `${listed.length} sources`}</summary>
          <ul>
            {listed.map((source) => (
              <SourceRow key={source.id} source={source} now={now} staleAfter={staleAfter} />
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

function SourceRow({ source, now, staleAfter }: { source: Source; now: Date; staleAfter: number }) {
  const days = ageInDays(source.observedAt, now);
  const stale = days > staleAfter;
  const when = !Number.isFinite(days)
    ? "date unknown"
    : days === 0
      ? "today"
      : days === 1
        ? "yesterday"
        : `${days} days ago`;

  return (
    <li className="ec-source" data-stance={source.stance}>
      <span className="ec-stance" data-stance={source.stance}>
        <span aria-hidden="true">{STANCE_MARK[source.stance]}</span> {STANCE_LABEL[source.stance]}
      </span>
      <span className="ec-source-body">
        {isSafeUrl(source.url) ? (
          <a href={source.url} target="_blank" rel="noopener noreferrer">
            {source.title}
          </a>
        ) : (
          <span className="ec-source-title">{source.title}</span>
        )}
        {source.excerpt ? <span className="ec-excerpt">{source.excerpt}</span> : null}
        <span className="ec-meta">
          {source.kind} · <time dateTime={source.observedAt}>{when}</time>
          {stale ? <span className="ec-stale"> · may be out of date</span> : null}
        </span>
      </span>
    </li>
  );
}
