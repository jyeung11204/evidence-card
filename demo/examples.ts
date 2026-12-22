import type { Evidence } from "../src/index.js";

/** All ages in the demo are measured from this moment, so the page always reads the same. */
export const DEMO_NOW = new Date("2026-12-21T17:00:00Z");

export const examples: Array<{ label: string; evidence: Evidence }> = [
  {
    label: "Strong: three independent sources agree",
    evidence: {
      claim: "Refund order A-1042 in full ($212.40)",
      recommendation: "The package was lost in transit. A refund is within policy.",
      sources: [
        {
          id: "carrier",
          title: "Carrier marked the package lost",
          kind: "event",
          stance: "supports",
          observedAt: "2026-12-20T09:12:00Z",
          excerpt: "Status: LOST · last scan Dec 14",
        },
        {
          id: "warehouse",
          title: "No return scan at the warehouse",
          kind: "metric",
          stance: "supports",
          observedAt: "2026-12-21T08:00:00Z",
        },
        {
          id: "history",
          title: "Customer has no past refund claims",
          kind: "document",
          stance: "supports",
          observedAt: "2026-12-21T08:05:00Z",
          excerpt: "0 claims in 4 years, 31 orders",
        },
        {
          id: "ticket",
          title: "Customer's message",
          kind: "feedback",
          stance: "context",
          observedAt: "2026-12-21T07:40:00Z",
          excerpt: "“It never arrived, and it was a gift.”",
        },
      ],
    },
  },
  {
    label: "Contested: the sources disagree",
    evidence: {
      claim: "Checkout drop-off rose because of the new address form",
      recommendation: "Roll the form back for half of visitors and compare.",
      sources: [
        {
          id: "funnel",
          title: "Drop-off at the address step rose from 18% to 26%",
          kind: "metric",
          stance: "supports",
          observedAt: "2026-12-19T00:00:00Z",
          origin: "events-table",
        },
        {
          id: "dashboard",
          title: "Weekly checkout dashboard shows the same rise",
          kind: "metric",
          stance: "supports",
          observedAt: "2026-12-20T00:00:00Z",
          origin: "events-table",
        },
        {
          id: "outage",
          title: "Payment provider reported slow responses that week",
          kind: "event",
          stance: "contradicts",
          observedAt: "2026-12-17T15:00:00Z",
          url: "https://example.com/status",
        },
      ],
    },
  },
  {
    label: "Weak: one supporting source, and it is old",
    evidence: {
      claim: "Enterprise customers want a dark theme",
      sources: [
        {
          id: "survey",
          title: "Customer survey: dark theme ranked third",
          kind: "feedback",
          stance: "supports",
          observedAt: "2026-09-02T00:00:00Z",
        },
      ],
    },
  },
];
