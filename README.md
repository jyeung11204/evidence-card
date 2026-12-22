# evidence-card

[![CI](https://github.com/jyeung11204/evidence-card/actions/workflows/ci.yml/badge.svg)](https://github.com/jyeung11204/evidence-card/actions/workflows/ci.yml)

**When an AI agent recommends something, the person approving it needs to know why, in seconds.** evidence-card is a small data format and a React component that show what backs a claim, how fresh it is, how many independent sources agree, and what disagrees.

**[See the live demo →](https://jyeung11204.github.io/evidence-card/)**

```text
┌──────────────────────────────────────────────────────────┐
│ (Contested)                                              │
│ Checkout drop-off rose because of the new address form   │
│ Roll the form back for half of visitors and compare.     │
│ 1 independent source supports this, and 1 disagrees.     │
│                                                          │
│ Check before acting                                      │
│ • One source disagrees. Read it before acting.           │
│ • Every supporting source comes from the same origin,    │
│   so they count as one.                                  │
│                                                          │
│ ▾ 3 sources                                              │
│ − Disagrees  Payment provider reported slow responses    │
│ + Supports   Drop-off at the address step rose 18% → 26% │
│ + Supports   Weekly checkout dashboard shows the same    │
└──────────────────────────────────────────────────────────┘
```

## What it does differently

- **Disagreeing sources come first.** They are what a person most needs to see before saying yes.
- **Sources built on the same data count once.** Three dashboards on one table are one piece of evidence, not three. Give them the same `origin`.
- **Old evidence is called out.** Sources older than `staleAfterDays` (default 30) stop counting as support and are marked "may be out of date."
- **Strength is a word, never a percentage.** Strong, moderate, weak, contested or none, each with a plain rule behind it. A number like 87% suggests a precision the evidence does not have.
- **Accessible.** A labelled region with a real heading, words alongside every color, keyboard-friendly source list, light and dark themes, and a legible typeface at 17 px.

## Install

```bash
npm install evidence-card
```

## Use it

```tsx
import { EvidenceCard } from "evidence-card";
import "evidence-card/styles.css";

<EvidenceCard
  evidence={{
    claim: "Refund order A-1042 in full ($212.40)",
    recommendation: "The package was lost in transit. A refund is within policy.",
    sources: [
      { id: "carrier", title: "Carrier marked the package lost", kind: "event",
        stance: "supports", observedAt: "2026-12-20T09:12:00Z" },
      { id: "history", title: "Customer has no past refund claims", kind: "document",
        stance: "supports", observedAt: "2026-12-21T08:05:00Z" },
    ],
  }}
/>;
```

## The data format

The format is published as a JSON Schema in [`schema/evidence.schema.json`](schema/evidence.schema.json), so an agent can be asked to return it directly, and any tool can check it.

| Field | Meaning |
| --- | --- |
| `claim` | What the agent believes or proposes, as one sentence. |
| `recommendation` | Optional. What to do about it. |
| `sources[].stance` | `supports`, `contradicts` or `context`. |
| `sources[].kind` | `metric`, `event`, `document`, `feedback`, `person` or `other`. |
| `sources[].observedAt` | When the fact was observed, not when the agent read it. |
| `sources[].origin` | Optional. Sources with the same origin count once. |
| `staleAfterDays` | Optional. When a source stops counting as fresh. Default 30. |

Agent output should never be trusted as is: run `validateEvidence(data)` before showing it. It lists every problem, and refuses links that are not `http` or `https`.

## How strength is decided

`assess(evidence)` returns the judgment without any interface, so the same rules can be used in a server, a log, or a different component.

| Strength | Rule |
| --- | --- |
| none | Nothing supports the claim. |
| contested | At least as many independent sources disagree as agree. |
| strong | 3 or more fresh, independent sources agree, and none disagree. |
| moderate | 2 or more fresh, independent sources agree. |
| weak | Anything else, such as a single source or only stale ones. |

The reasons behind these rules are in [DESIGN.md](DESIGN.md).

## Develop

```bash
npm install
npm run demo    # the demo page at http://localhost:5173
npm run check   # lint, type-check and 22 tests
```

## License

[MIT](LICENSE)
