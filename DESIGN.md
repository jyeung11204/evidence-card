# Design notes

Agents now recommend actions that people approve. An approval is only as good as the person's understanding of why the agent thinks it is right. evidence-card is built around one question: what does a person need to see, in a few seconds, to approve or push back with confidence?

## 1. Lead with the claim, then the judgment, then the sources

The card reads top down in the order a person decides: what is proposed, how well it holds up, what to check, and only then the details. Sources start folded when the evidence is strong, and open when it is not, because that is when a person needs to read them.

## 2. Disagreement first

A list sorted by "most relevant" hides the one source that should stop the action. Disagreeing sources are listed first, and any disagreement also appears under "Check before acting." Agents tend to present the case for what they propose. The card's job is to show the case against it too.

## 3. Count independence, not volume

Agents can cite the same fact many times: a dashboard, a report on that dashboard, and an export of that report. Volume then looks like corroboration. Sources that share an `origin` count once, and when every supporting source shares one origin, the card says so.

## 4. Freshness is part of the evidence

A fact observed months ago may no longer be true. `observedAt` is when the fact was observed, not when the agent read it, because an agent can read an old fact today. Stale sources stop counting as support, but stay visible and are marked, so a person can still weigh them.

A missing or broken date counts as unknown age, never as fresh.

## 5. Words, not percentages

A confidence score such as 87% invites false precision and is hard to act on. The card uses five words, each backed by a rule simple enough to explain in one line. The rules are deliberately conservative: one disagreement keeps evidence from being called strong.

## 6. The judgment is separate from the interface

`assess()` holds every rule and has no interface code. The same judgment can drive a server-side check ("do not auto-run anything with contested evidence"), a log, or a different component.

## 7. Agent output is untrusted input

Evidence comes from an agent, which may have read web pages or documents written by anyone. `validateEvidence()` checks the shape, and the component only links to `http` and `https` addresses, opened with `noopener`.

## What it does not do

- **Judge whether a source is true.** It reports what the agent says the sources say. Checking a source's content is a separate step.
- **Weigh sources differently.** A signed contract and a forum post count the same today. Source reliability is a natural next addition, and is left out until it can be explained as plainly as the current rules.
