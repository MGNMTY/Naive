// Implementation research as code: how a concept is best built, and whether ours is built that way.
// A practice carries a function that runs our real code, so "kept" and "broken" are worked out on every read and
// never written down. The table in a view is printed from here. Pure: no I/O.

/** A source from the standards or references catalog, and how it was read. */
export interface Source {
  readonly catalog: string;
  readonly title: string;
  readonly url: string;
  readonly read: "direct" | "second-hand";
}

/** What running our code showed. `saw` is what it did instead, in words a reader can check. */
export type Seen = { readonly kept: true } | { readonly kept: false; readonly saw: string };

/** What the design does about a practice our code breaks. */
export type Answer =
  /** The test or model that proves the designed fix. A link to prose proves nothing, so it is refused. */
  | { readonly _tag: "Fix"; readonly proof: string }
  | { readonly _tag: "Deliberate"; readonly why: string; readonly decision: string }
  /** Only running something new can settle it. A design cannot be agreed while one is open. */
  | { readonly _tag: "Experiment"; readonly question: string };

export interface Practice {
  readonly says: string;
  readonly from: readonly [Source, ...Source[]];
  /** Runs our code. Never a claim typed in. */
  readonly ours: () => Seen;
  readonly answer?: Answer;
}

/** The research behind one view: the family it belongs to and the practices that family gives. */
export interface Research {
  readonly view: string;
  readonly family: string;
  readonly practices: readonly [Practice, ...Practice[]];
}

export type Verdict = "kept" | "broken" | "fix designed" | "deliberate" | "experiment open" | "could not run";
export interface Row { readonly practice: Practice; readonly verdict: Verdict; readonly saw: string }

/** One practice against our code. Code that throws has shown nothing, so it never reads as kept. */
export function rowOf(practice: Practice): Row {
  throw new Error("not built: rowOf");
}

export type Rule = "missing" | "too-few-sources" | "unknown-source" | "broken" | "could-not-run" | "experiment-open" | "answer-not-found" | "stale-answer" | "table-drift";
export interface Finding { readonly view: string; readonly rule: Rule; readonly message: string }

/** What the check looks up outside the module: the catalog's ids, and whether a path or a decision exists. */
export interface Lookup { readonly catalog: ReadonlySet<string>; readonly exists: (path: string) => boolean }

/** Every reason one view's research does not let its design be agreed. Pure besides what `ours` runs. */
export function findingsOf(research: Research, look: Lookup): readonly Finding[] {
  throw new Error("not built: findingsOf");
}

const cell = (s: string): string => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

/** The table a view shows in its Standards section, printed from the research. */
export function tableOf(research: Research): string {
  throw new Error("not built: tableOf");
}

/** The shrink-only comparison, by name and never by count: a new miss cannot take a cleared one's place. */
export function againstBaseline(missing: readonly string[], listed: ReadonlySet<string>): { readonly fresh: readonly string[]; readonly cleared: readonly string[] } {
  throw new Error("not built: againstBaseline");
}
