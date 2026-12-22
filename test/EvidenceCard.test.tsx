import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DEMO_NOW, examples } from "../demo/examples.js";
import { type Evidence, EvidenceCard } from "../src/index.js";

afterEach(cleanup);

const [strong, contested, weak] = examples.map((e) => e.evidence) as [Evidence, Evidence, Evidence];

describe("EvidenceCard", () => {
  it("is a labelled region named after the claim", () => {
    render(<EvidenceCard evidence={strong} now={DEMO_NOW} />);
    const card = screen.getByRole("region", { name: "Refund order A-1042 in full ($212.40)" });
    expect(within(card).getByRole("heading", { level: 3 })).toBeTruthy();
  });

  it("writes the strength as words, not only as color", () => {
    render(<EvidenceCard evidence={strong} now={DEMO_NOW} />);
    expect(screen.getByText("Strong evidence")).toBeTruthy();
    expect(
      screen.getByText("Backed by 3 independent sources, the newest from today."),
    ).toBeTruthy();
  });

  it("lists disagreeing sources first", () => {
    render(<EvidenceCard evidence={contested} now={DEMO_NOW} />);
    const items = screen.getAllByRole("listitem").filter((li) => li.className === "ec-source");
    expect(items[0]?.textContent).toContain("Disagrees");
    expect(items[0]?.textContent).toContain("Payment provider reported slow responses");
  });

  it("shows what to check before acting", () => {
    render(<EvidenceCard evidence={contested} now={DEMO_NOW} />);
    const note = screen.getByRole("note", { name: "Check before acting" });
    expect(note.textContent).toContain("One source disagrees");
    expect(note.textContent).toContain("same origin");
  });

  it("marks stale sources in words", () => {
    render(<EvidenceCard evidence={weak} now={DEMO_NOW} />);
    expect(screen.getByText(/may be out of date/)).toBeTruthy();
    expect(screen.getByText("110 days ago")).toBeTruthy();
  });

  it("opens the source list unless the evidence is strong", () => {
    const { container, rerender } = render(<EvidenceCard evidence={strong} now={DEMO_NOW} />);
    expect(container.querySelector("details")?.open).toBe(false);
    rerender(<EvidenceCard evidence={contested} now={DEMO_NOW} />);
    expect(container.querySelector("details")?.open).toBe(true);
  });

  it("only links to http and https addresses, and opens them safely", () => {
    const risky: Evidence = {
      claim: "Claim",
      sources: [
        {
          id: "a",
          title: "Unsafe",
          kind: "document",
          stance: "supports",
          observedAt: "2026-12-20T00:00:00Z",
          url: "javascript:alert(1)",
        },
        {
          id: "b",
          title: "Safe",
          kind: "document",
          stance: "supports",
          observedAt: "2026-12-20T00:00:00Z",
          url: "https://example.com",
        },
      ],
    };
    render(<EvidenceCard evidence={risky} now={DEMO_NOW} />);
    expect(screen.queryByRole("link", { name: "Unsafe" })).toBeNull();
    const safe = screen.getByRole("link", { name: "Safe" });
    expect(safe.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("can hide context sources", () => {
    render(<EvidenceCard evidence={strong} now={DEMO_NOW} showContext={false} />);
    expect(screen.queryByText("Customer's message")).toBeNull();
    expect(screen.getByText("3 sources")).toBeTruthy();
  });
});
