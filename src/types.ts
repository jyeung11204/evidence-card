/** What kind of thing a source is. Shown to people, so keep the set small. */
export type SourceKind = "metric" | "event" | "document" | "feedback" | "person" | "other";

/** Whether a source backs the claim, argues against it, or just adds context. */
export type Stance = "supports" | "contradicts" | "context";

export interface Source {
  id: string;
  /** Short title a person can scan: "Carrier marked package lost". */
  title: string;
  kind: SourceKind;
  stance: Stance;
  /** When the fact was observed, not when the agent read it. ISO 8601. */
  observedAt: string;
  /**
   * Sources that share an origin count once. Three dashboards built on the same
   * table are one piece of evidence, not three. Defaults to the source id.
   */
  origin?: string;
  url?: string;
  /** A short quote or number from the source. */
  excerpt?: string;
}

export interface Evidence {
  /** What the agent believes or proposes: "Refund order A-1042 in full". */
  claim: string;
  /** Optional one-line suggestion of what to do about it. */
  recommendation?: string;
  sources: Source[];
  /** A source older than this many days counts as stale. Default: 30. */
  staleAfterDays?: number;
}

/**
 * How well the evidence holds up, as a word people understand.
 * Never a percentage: a number like 0.87 suggests a precision the evidence does not have.
 */
export type Strength = "strong" | "moderate" | "weak" | "contested" | "none";

export interface Assessment {
  strength: Strength;
  /** Independent origins among fresh supporting sources. */
  supporting: number;
  /** Independent origins among contradicting sources, fresh or not. */
  contradicting: number;
  staleSupporting: number;
  /** Age of the newest supporting source, in whole days. null when there is none. */
  newestDays: number | null;
  /** One plain sentence for the card. */
  summary: string;
  /** Things a person should check before acting. */
  cautions: string[];
}
