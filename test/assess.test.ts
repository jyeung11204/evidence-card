import { describe, expect, it } from "vitest";
import { DEMO_NOW, examples } from "../demo/examples.js";
import { type Evidence, type Source, assess, validateEvidence } from "../src/index.js";

const now = new Date("2026-12-21T12:00:00Z");
const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000).toISOString();

function source(id: string, stance: Source["stance"], age = 1, origin?: string): Source {
  return {
    id,
    title: id,
    kind: "metric",
    stance,
    observedAt: daysAgo(age),
    ...(origin ? { origin } : {}),
  };
}

const evidence = (...sources: Source[]): Evidence => ({ claim: "Claim", sources });

describe("assess", () => {
  it("says none when nothing supports the claim", () => {
    expect(assess(evidence(source("a", "context")), now)).toMatchObject({
      strength: "none",
      summary: "Nothing supports this yet.",
    });
  });

  it("calls one fresh source weak", () => {
    expect(assess(evidence(source("a", "supports")), now)).toMatchObject({
      strength: "weak",
      summary: "Backed by a single source.",
    });
  });

  it("calls two independent sources moderate", () => {
    expect(assess(evidence(source("a", "supports"), source("b", "supports")), now).strength).toBe(
      "moderate",
    );
  });

  it("calls three fresh, independent, undisputed sources strong", () => {
    const result = assess(
      evidence(source("a", "supports", 0), source("b", "supports", 3), source("c", "supports", 9)),
      now,
    );
    expect(result).toMatchObject({
      strength: "strong",
      supporting: 3,
      newestDays: 0,
      summary: "Backed by 3 independent sources, the newest from today.",
      cautions: [],
    });
  });

  it("counts sources with the same origin once", () => {
    const result = assess(
      evidence(
        source("a", "supports", 1, "events"),
        source("b", "supports", 1, "events"),
        source("c", "supports", 1, "events"),
      ),
      now,
    );
    expect(result.strength).toBe("weak");
    expect(result.cautions).toContain(
      "Every supporting source comes from the same origin, so they count as one.",
    );
  });

  it("calls it contested when as many sources disagree as agree", () => {
    const result = assess(evidence(source("a", "supports"), source("b", "contradicts")), now);
    expect(result).toMatchObject({
      strength: "contested",
      summary: "1 independent source supports this, and 1 disagrees.",
    });
    expect(result.cautions[0]).toBe("One source disagrees. Read it before acting.");
  });

  it("keeps a single disagreement from erasing strong support, but drops it to moderate", () => {
    const result = assess(
      evidence(
        source("a", "supports"),
        source("b", "supports"),
        source("c", "supports"),
        source("d", "contradicts"),
      ),
      now,
    );
    expect(result).toMatchObject({
      strength: "moderate",
      summary: "Backed by 3 independent sources, though 1 disagrees.",
    });
  });

  it("does not count stale sources as support, and says so", () => {
    const result = assess(evidence(source("a", "supports", 45)), now);
    expect(result).toMatchObject({
      strength: "weak",
      supporting: 0,
      staleSupporting: 1,
      summary: "Only stale evidence: the newest supporting source is from 45 days ago.",
    });
    expect(result.cautions[0]).toMatch(/older than 30 days/);
  });

  it("lets each claim set its own idea of stale", () => {
    const fastMoving: Evidence = { ...evidence(source("a", "supports", 3)), staleAfterDays: 2 };
    expect(assess(fastMoving, now).staleSupporting).toBe(1);
  });

  it("treats a missing date as unknown age, never as fresh", () => {
    const broken = evidence({ ...source("a", "supports"), observedAt: "not a date" });
    const result = assess(broken, now);
    expect(result.supporting).toBe(0);
    expect(result.cautions).toContain("Some sources have no valid date, so their age is unknown.");
  });

  it("reads the demo examples the way the demo labels them", () => {
    expect(examples.map((e) => assess(e.evidence, DEMO_NOW).strength)).toEqual([
      "strong",
      "contested",
      "weak",
    ]);
  });
});

describe("validateEvidence", () => {
  it("accepts every demo example", () => {
    for (const { evidence: e } of examples) expect(validateEvidence(e).ok).toBe(true);
  });

  it("lists every problem at once", () => {
    const result = validateEvidence({
      claim: "",
      sources: [
        { id: "a", title: "", kind: "rumor", stance: "maybe", observedAt: "soon" },
        { id: "a", title: "x", kind: "metric", stance: "supports", observedAt: daysAgo(1) },
      ],
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems).toEqual([
        '"claim" must be a non-empty sentence.',
        'Source 1 needs a "title".',
        'Source 1: "kind" must be one of metric, event, document, feedback, person, other.',
        'Source 1: "stance" must be one of supports, contradicts, context.',
        'Source 1: "observedAt" must be a date, such as "2026-12-20T14:00:00Z".',
        'Source 2: id "a" is used twice.',
      ]);
    }
  });

  it("refuses links that are not http or https", () => {
    const result = validateEvidence(
      evidence({ ...source("a", "supports"), url: "javascript:alert(1)" }),
    );
    expect(result.ok).toBe(false);
  });
});
