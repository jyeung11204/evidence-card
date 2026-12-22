import type { Assessment, Evidence, Source, Strength } from "./types.js";

const DAY = 24 * 60 * 60 * 1000;
const DEFAULT_STALE_DAYS = 30;

/** Days between a source's observation and now, rounded down. Future dates count as 0. */
export function ageInDays(observedAt: string, now: Date): number {
  const time = Date.parse(observedAt);
  if (Number.isNaN(time)) return Number.POSITIVE_INFINITY;
  return Math.max(0, Math.floor((now.getTime() - time) / DAY));
}

/** Count distinct origins, so sources built on the same data count once. */
export function independentCount(sources: Source[]): number {
  return new Set(sources.map((s) => s.origin ?? s.id)).size;
}

/**
 * Turn a list of sources into a judgment a person can act on.
 *
 * - none:      nothing supports the claim
 * - contested: at least as many independent sources disagree as agree
 * - strong:    3 or more fresh, independent sources agree and none disagree
 * - moderate:  2 or more fresh, independent sources agree
 * - weak:      everything else, such as one source, or only stale ones
 */
export function assess(evidence: Evidence, now: Date = new Date()): Assessment {
  const staleAfter = evidence.staleAfterDays ?? DEFAULT_STALE_DAYS;
  const isFresh = (s: Source) => ageInDays(s.observedAt, now) <= staleAfter;

  const supportingSources = evidence.sources.filter((s) => s.stance === "supports");
  const freshSupporting = supportingSources.filter(isFresh);
  const contradictingSources = evidence.sources.filter((s) => s.stance === "contradicts");

  const supporting = independentCount(freshSupporting);
  const contradicting = independentCount(contradictingSources);
  const staleSupporting = independentCount(supportingSources.filter((s) => !isFresh(s)));
  const allSupporting = independentCount(supportingSources);

  const newestDays =
    supportingSources.length === 0
      ? null
      : Math.min(...supportingSources.map((s) => ageInDays(s.observedAt, now)));

  let strength: Strength;
  if (allSupporting === 0) strength = "none";
  else if (contradicting > 0 && contradicting >= supporting) strength = "contested";
  else if (supporting >= 3 && contradicting === 0) strength = "strong";
  else if (supporting >= 2) strength = "moderate";
  else strength = "weak";

  return {
    strength,
    supporting,
    contradicting,
    staleSupporting,
    newestDays,
    summary: summarize(strength, supporting, contradicting, staleSupporting, newestDays),
    cautions: cautionsFor(evidence, supportingSources, contradicting, staleSupporting, staleAfter),
  };
}

function sources(n: number): string {
  return n === 1 ? "1 independent source" : `${n} independent sources`;
}

function age(days: number): string {
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

function summarize(
  strength: Strength,
  supporting: number,
  contradicting: number,
  stale: number,
  newestDays: number | null,
): string {
  switch (strength) {
    case "none":
      return "Nothing supports this yet.";
    case "contested":
      return `${capital(sources(supporting))} ${supporting === 1 ? "supports" : "support"} this, and ${contradicting} ${contradicting === 1 ? "disagrees" : "disagree"}.`;
    case "strong":
      return `Backed by ${sources(supporting)}, the newest from ${age(newestDays ?? 0)}.`;
    case "moderate":
      return contradicting > 0
        ? `Backed by ${sources(supporting)}, though ${contradicting} ${contradicting === 1 ? "disagrees" : "disagree"}.`
        : `Backed by ${sources(supporting)}.`;
    case "weak":
      if (supporting === 0 && stale > 0) {
        return `Only stale evidence: the newest supporting source is from ${age(newestDays ?? 0)}.`;
      }
      return "Backed by a single source.";
  }
}

function cautionsFor(
  evidence: Evidence,
  supportingSources: Source[],
  contradicting: number,
  stale: number,
  staleAfter: number,
): string[] {
  const cautions: string[] = [];
  if (contradicting > 0) {
    cautions.push(
      `${contradicting === 1 ? "One source disagrees" : `${contradicting} sources disagree`}. Read ${contradicting === 1 ? "it" : "them"} before acting.`,
    );
  }
  if (stale > 0) {
    cautions.push(
      `${stale === 1 ? "One supporting source is" : `${stale} supporting sources are`} older than ${staleAfter} days and may no longer be true.`,
    );
  }
  if (supportingSources.length > 1 && independentCount(supportingSources) === 1) {
    cautions.push("Every supporting source comes from the same origin, so they count as one.");
  }
  if (evidence.sources.some((s) => Number.isNaN(Date.parse(s.observedAt)))) {
    cautions.push("Some sources have no valid date, so their age is unknown.");
  }
  return cautions;
}

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
