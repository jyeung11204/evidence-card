import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { EvidenceCard } from "../src/index.js";
import "../src/evidence-card.css";
import { DEMO_NOW, examples } from "./examples.js";

function Demo() {
  return (
    <main className="demo">
      <h1>evidence-card</h1>
      <p className="lede">
        Why an AI agent believes something, in a form a person can check in seconds. Disagreeing
        sources come first, sources built on the same data count once, and strength is a word, never
        a percentage.
      </p>
      {examples.map(({ label, evidence }) => (
        <section key={label} className="demo-example">
          <h2>{label}</h2>
          <EvidenceCard evidence={evidence} now={DEMO_NOW} />
        </section>
      ))}
      <p className="demo-footer">
        <a href="https://github.com/jyeung11204/evidence-card">Source on GitHub</a>
      </p>
    </main>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Demo />
    </StrictMode>,
  );
}
