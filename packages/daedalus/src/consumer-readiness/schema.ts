// Schema and domain types for Daedalus consumer readiness (consumer-readiness/README.md, EE-437 to EE-444).
import { Schema } from "effect";

export const CAPABILITY_SORTS = ["rule", "kind", "program", "standard"] as const;
export type CapabilitySort = typeof CAPABILITY_SORTS[number];

export const RUNGS = [
  "unasked",
  "asked",
  "specified",
  "built",
  "canaried",
  "released",
  "proven",
] as const;
export type Rung = typeof RUNGS[number];

export const CONSUMER_STAGES = [
  "none",
  "asked",
  "built",
  "released",
  "gone",
] as const;
export type ConsumerStage = typeof CONSUMER_STAGES[number];

export const SUBJECT_KINDS = ["repository", "corpus-case", "seeded"] as const;
export type SubjectKind = typeof SUBJECT_KINDS[number];

/** Canonical capability node id: daedalus:capability/<sort>/<name>. */
export function capabilityNodeId(sort: CapabilitySort, name: string): string {
  return `daedalus:capability/${sort}/${name}`;
}

const CAPABILITY_ID_RE = /^daedalus:capability\/(rule|kind|program|standard)\/([a-z0-9][a-z0-9._-]*)$/;

export function parseCapabilityNodeId(
  id: string,
): { readonly sort: CapabilitySort; readonly name: string } | null {
  const m = CAPABILITY_ID_RE.exec(id);
  if (!m) return null;
  return { sort: m[1] as CapabilitySort, name: m[2]! };
}

export const RealUseSubject = Schema.Struct({
  kind: Schema.Literals(SUBJECT_KINDS),
  id: Schema.String,
  commit: Schema.optional(Schema.String),
});
export type RealUseSubject = typeof RealUseSubject.Type;

export const RealUseRun = Schema.Struct({
  id: Schema.String,
  required: Schema.Boolean,
  merged: Schema.Boolean,
});
export type RealUseRun = typeof RealUseRun.Type;

/** One recorded execution of a capability in a pipeline. */
export const RealUse = Schema.Struct({
  capability: Schema.String,
  consumer: Schema.String,
  /** The release tag from kitRun when run from a pinned release, or null when run from a branch. */
  from: Schema.NullOr(Schema.String),
  subject: RealUseSubject,
  run: RealUseRun,
});
export type RealUse = typeof RealUse.Type;

/** Pure typed facts from which a capability's rung and unused status are derived on every read. */
export interface CapabilityFacts {
  readonly id: string;
  readonly sort: CapabilitySort;
  readonly name: string;
  /** Derived by inverting consumer interface.json uses edges. Never written by the producer. */
  readonly consumers: readonly string[];
  /** A build record on main with a frozen spec and acceptance tests that failed at the skeleton commit. */
  readonly specified: boolean;
  /** Its acceptance tests pass on main. */
  readonly tests: boolean;
  /** A known-good and known-bad case in the corpus, and the last health run saw it fire on a seeded bad input. */
  readonly canary: boolean;
  /** The release tag carrying it (e.g. "daedalus-v0.3.0"), or null if not yet released. */
  readonly released: string | null;
  /** Number of releases elapsed since this capability was released. */
  readonly releasesSince: number;
  /** Recorded pipeline executions of this capability. */
  readonly realUses: readonly RealUse[];
  /** A person's message id (cmsg_...) accepting the finding of a counted real use as sound, or null. */
  readonly accepted: string | null;
}

export interface CapabilityRegisterEntry {
  readonly id: string;
  readonly sort: CapabilitySort;
  readonly name: string;
  readonly rung: Rung;
  readonly stage: ConsumerStage;
  readonly consumers: readonly string[];
  readonly releasesSince: number;
  readonly countedUses: number;
  readonly unused: boolean;
  readonly memberHash: string;
  /** Facts still missing for this capability to reach proven. */
  readonly missing: readonly string[];
}

export const ListedUnused = Schema.Struct({
  says: Schema.optional(Schema.String),
  unused: Schema.Array(Schema.String),
});
export type ListedUnused = typeof ListedUnused.Type;

export interface ConsumerReadinessReport {
  readonly capabilities: readonly CapabilityRegisterEntry[];
  readonly counts: Readonly<Record<Rung, number>>;
  readonly unused: readonly string[];
  readonly findings: readonly string[];
  readonly readyForRelease: boolean;
}
