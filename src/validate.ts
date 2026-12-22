import type { Evidence, SourceKind, Stance } from "./types.js";

const KINDS: readonly SourceKind[] = ["metric", "event", "document", "feedback", "person", "other"];
const STANCES: readonly Stance[] = ["supports", "contradicts", "context"];

export type Validation = { ok: true; evidence: Evidence } | { ok: false; problems: string[] };

/**
 * Check data from an agent before showing it to a person. Lists every problem.
 * Agents produce this data, so it must be checked, never trusted.
 */
export function validateEvidence(input: unknown): Validation {
  const problems: string[] = [];
  if (!isObject(input)) return { ok: false, problems: ["Evidence must be an object."] };

  if (typeof input.claim !== "string" || !input.claim.trim()) {
    problems.push('"claim" must be a non-empty sentence.');
  }
  if (input.recommendation !== undefined && typeof input.recommendation !== "string") {
    problems.push('"recommendation" must be text.');
  }
  if (
    input.staleAfterDays !== undefined &&
    (typeof input.staleAfterDays !== "number" || input.staleAfterDays <= 0)
  ) {
    problems.push('"staleAfterDays" must be a positive number.');
  }
  if (!Array.isArray(input.sources)) {
    problems.push('"sources" must be a list.');
    return { ok: false, problems };
  }

  const ids = new Set<string>();
  input.sources.forEach((source: unknown, i: number) => {
    const at = `Source ${i + 1}`;
    if (!isObject(source)) {
      problems.push(`${at} must be an object.`);
      return;
    }
    if (typeof source.id !== "string" || !source.id) problems.push(`${at} needs an "id".`);
    else if (ids.has(source.id)) problems.push(`${at}: id "${source.id}" is used twice.`);
    else ids.add(source.id);
    if (typeof source.title !== "string" || !source.title.trim()) {
      problems.push(`${at} needs a "title".`);
    }
    if (!KINDS.includes(source.kind as SourceKind)) {
      problems.push(`${at}: "kind" must be one of ${KINDS.join(", ")}.`);
    }
    if (!STANCES.includes(source.stance as Stance)) {
      problems.push(`${at}: "stance" must be one of ${STANCES.join(", ")}.`);
    }
    if (typeof source.observedAt !== "string" || Number.isNaN(Date.parse(source.observedAt))) {
      problems.push(`${at}: "observedAt" must be a date, such as "2026-12-20T14:00:00Z".`);
    }
    if (source.url !== undefined && !isSafeUrl(source.url)) {
      problems.push(`${at}: "url" must be an http or https link.`);
    }
  });

  return problems.length > 0
    ? { ok: false, problems }
    : { ok: true, evidence: input as unknown as Evidence };
}

/** Only http and https links are shown. Anything else, such as javascript:, is refused. */
export function isSafeUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
