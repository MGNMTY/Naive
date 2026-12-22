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
  let seen: Seen;
  try { seen = practice.ours(); }
  catch (e) { return { practice, verdict: "could not run", saw: e instanceof Error ? e.message : String(e) }; }
  if (practice.answer?._tag === "Experiment") return { practice, verdict: "experiment open", saw: practice.answer.question };
  if (seen.kept === true) return { practice, verdict: "kept", saw: "" };
  const verdict = practice.answer?._tag === "Fix" ? "fix designed" : practice.answer?._tag === "Deliberate" ? "deliberate" : "broken";
  return { practice, verdict, saw: seen.saw };
}

export type Rule = "missing" | "too-few-sources" | "unknown-source" | "broken" | "could-not-run" | "experiment-open" | "answer-not-found" | "stale-answer" | "table-drift";
export interface Finding { readonly view: string; readonly rule: Rule; readonly message: string }

/** What the check looks up outside the module: the catalog's ids, and whether a path or a decision exists. */
export interface Lookup { readonly catalog: ReadonlySet<string>; readonly exists: (path: string) => boolean }

/** Every reason one view's research does not let its design be agreed. Pure besides what `ours` runs. */
export function findingsOf(research: Research, look: Lookup): readonly Finding[] {
  const out: Finding[] = [];
  const add = (rule: Rule, message: string): void => { out.push({ view: research.view, rule, message }); };
  const direct = new Set(research.practices.flatMap((p) => p.from).filter((s) => s.read === "direct").map((s) => s.catalog));
  if (direct.size < 2) add("too-few-sources", `${direct.size} source(s) read directly; the research needs two`);
  for (const s of new Map(research.practices.flatMap((p) => p.from).map((x) => [x.catalog, x])).values())
    if (!look.catalog.has(s.catalog)) add("unknown-source", `${s.title} (${s.catalog}) has no record in the catalog`);
  for (const p of research.practices) {
    const row = rowOf(p);
    if (row.verdict === "broken") add("broken", `"${p.says}": ${row.saw}; no fix is designed`);
    if (row.verdict === "could not run") add("could-not-run", `"${p.says}": ${row.saw}`);
    if (row.verdict === "experiment open") add("experiment-open", `"${p.says}": run it before the design is agreed: ${row.saw}`);
    if (row.verdict === "kept" && p.answer) add("stale-answer", `"${p.says}" is kept, so its ${p.answer._tag.toLowerCase()} answer goes`);
    const target = p.answer?._tag === "Fix" ? p.answer.proof : p.answer?._tag === "Deliberate" ? `docs/decisions/${p.answer.decision}.json` : null;
    if (p.answer?._tag === "Fix" && !/(-test\.ts|\.tla)$/.test(p.answer.proof)) add("answer-not-found", `"${p.says}": ${p.answer.proof} is not a test or a model`);
    else if (target !== null && !look.exists(target)) add("answer-not-found", `"${p.says}": ${target} does not exist`);
  }
  return out;
}

const cell = (s: string): string => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

/** The table a view shows in its Standards section, printed from the research. */
export function tableOf(research: Research): string {
  const rows = research.practices.map((p) => {
    const r = rowOf(p);
    const from = p.from.map((s) => `[${s.title}](ref:${s.catalog})`).join(", ");
    const next = p.answer?._tag === "Fix" ? p.answer.proof : p.answer?._tag === "Deliberate" ? `${p.answer.why} (${p.answer.decision})` : "";
    return `| ${cell(p.says)} | ${from} | ${r.verdict} | ${cell(r.saw)} | ${cell(next)} |`;
  });
  return [`Family: ${research.family}.`, "", "| Practice | Source | Ours | What our code did | What the design does |", "|---|---|---|---|---|", ...rows].join("\n");
}

/** The shrink-only comparison, by name and never by count: a new miss cannot take a cleared one's place. */
export function againstBaseline(missing: readonly string[], listed: ReadonlySet<string>): { readonly fresh: readonly string[]; readonly cleared: readonly string[] } {
  const now = new Set(missing);
  return { fresh: missing.filter((v) => !listed.has(v)), cleared: [...listed].filter((v) => !now.has(v)) };
}
