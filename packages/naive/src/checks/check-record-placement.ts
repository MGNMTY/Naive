// Checks where each record type belongs (T8, the theorems view): the owner the data model declares for a record type
// against the owner computed from the elements that write it, the lowest common ancestor of the writers raised to the
// process group (packages/naive/src/records/record-placement.ts, proved in packages/naive/lean/Naive/Placement.lean).
//
// A writer is declared in one of two places, and nowhere else: a workflow step's `writes`, on the activity the step
// names (or its function when it names none), and a settled `stored` output of an element at level 3 or below. Levels
// 1 and 2 are computed from their children, so their outputs are not writers. A read never counts.
//
// Verdicts (record-placement.ts): a `contradicted` declaration always fails. A type with `no-writer`, and one whose
// declaration is `unproved`, must be listed in packages/naive/src/checks/record-placement.json. A type leaves the lists
// or moves from no_writer to unproved when it gains its first writers; none joins them and none moves back, which
// packages/daedalus/scripts/preflight-baselines.ts holds against main. So a new type lands with its writer declared.
// Record types outside the box (the method's and the workspace's), derived types, and types the data model
// gives the writer `projection`, which only the projector writes, are not placed by this check: no element writes them, and it fails
// when a workflow step or an element says it does.
//
//   node packages/naive/src/checks/check-record-placement.ts          check
//   node packages/naive/src/checks/check-record-placement.ts --shrunk  print the lists with every entry dropped that no longer holds, or moved to unproved, never one added
//   node packages/naive/src/checks/check-record-placement.ts --json   print every placement
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import type { NaiveError } from "../core/effect/errors.ts";
import { readJson } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { settled, type Element } from "../functions/metamodel/element.ts";
import { lifted, pathOf, VENTURE, verdictOf, type Path, type Placement } from "../records/record-placement.ts";
import { handOver } from "../../../effect-base/src/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
export const BASELINE = "packages/naive/src/checks/record-placement.json";
export const DATA_MODEL = "packages/naive/src/records/data-model.json";

/** The two lists that may only shrink: types nothing is declared to write, and declarations the writers do not yet force. */
export type Baseline = { readonly says: string; readonly no_writer: readonly string[]; readonly unproved: readonly string[] };

/** One workflow step as the check reads it. */
export type StepIn = { readonly activity?: string | undefined; readonly writes?: readonly string[] | undefined };
/** A record type as the data model declares it. */
export type DeclaredIn = { readonly id: string; readonly function: string | null; readonly level: string; readonly data?: string | undefined; readonly writer?: string | undefined };

/** Everything the check reads, so a test can break each rule on a copy. */
export interface Source {
  /** Each element and its parent: the tree the paths are read from. */
  readonly elements: readonly { readonly id: string; readonly parent: string | null }[];
  /** Each function id and its category's element id, such as strategy and 1.0. */
  readonly functions: readonly { readonly id: string; readonly category: string }[];
  readonly workflows: readonly { readonly function: string; readonly steps: readonly StepIn[] }[];
  /** The record types each route pattern resolves to. */
  readonly routes: Readonly<Record<string, readonly string[]>>;
  /** The element contracts, for their settled stored outputs. */
  readonly contracts: readonly Pick<Element, "id" | "level" | "outputs">[];
  readonly declared: readonly DeclaredIn[];
}

const byString = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** The end of an activity of our own, such as 7.4.3.N1: APQC gives its process no activity, so the process is the element that writes. */
const OUR_OWN = /\.N\d+$/;

/** The elements declared to write each record type, sorted. Pure. */
export const writersOf = (s: Source): ReadonlyMap<string, readonly string[]> => {
  const category = new Map(s.functions.map((f) => [f.id, f.category]));
  const found = new Map<string, Set<string>>();
  const add = (type: string, element: string): void => { const l = found.get(type); if (l) l.add(element); else found.set(type, new Set([element])); };
  for (const w of s.workflows) for (const step of w.steps) {
    const writer = step.activity?.replace(OUR_OWN, "") ?? category.get(w.function);
    if (writer === undefined) continue;
    for (const route of step.writes ?? []) for (const type of s.routes[route] ?? []) add(type, writer);
  }
  for (const e of s.contracts) {
    if (e.level < 3) continue;
    for (const o of settled(e.outputs) ?? []) if (o.type === "stored") add(o.record.id, e.id);
  }
  return new Map([...found].sort(([a], [b]) => byString(a, b)).map(([t, l]) => [t, [...l].sort(byString)]));
};

/** True for a record type this check places: one inside the box that elements write. */
export const placed = (d: DeclaredIn): boolean => d.level === "venture" && d.data !== "derived" && d.writer !== "projection";

/** Every placed record type's declared owner, computed owner and verdict, in id order. Pure. */
export const placements = (s: Source): readonly Placement[] => {
  const parentOf = new Map(s.elements.map((e) => [e.id, e.parent]));
  const category = new Map(s.functions.map((f) => [f.id, f.category]));
  const writers = writersOf(s);
  return s.declared.filter(placed).map((d): Placement => {
    const fn = d.function === null ? undefined : category.get(d.function);
    const declared: Path = d.function === null ? [VENTURE] : [VENTURE, fn ?? d.function];
    const ws = writers.get(d.id) ?? [];
    const computed = lifted(ws.map((w) => pathOf(w, parentOf)));
    return { type: d.id, declared, computed, writers: ws, verdict: verdictOf(declared, computed) };
  }).sort((a, b) => byString(a.type, b.type));
};

/** A type only the projector writes that a workflow step or an element also says it writes, by name. Pure. */
export const projectedProblems = (s: Source): string[] => {
  const writers = writersOf(s);
  return s.declared.filter((d) => d.writer === "projection").flatMap((d) => {
    const ws = writers.get(d.id) ?? [];
    return ws.length === 0 ? [] : [`${d.id}: ${DATA_MODEL} says only the projector writes it, but ${ws.join(", ")} write it too; take the write away or correct the writer`];
  });
};

const show = (p: Path | null): string => (p === null ? "none" : p.join(" > "));

/** Every rule, pure. */
export const placementProblems = (rows: readonly Placement[], baseline: Baseline): string[] => {
  const problems: string[] = [];
  const noWriter = new Set(baseline.no_writer), unproved = new Set(baseline.unproved);
  const by = new Map(rows.map((r) => [r.type, r]));
  for (const r of rows) {
    if (r.verdict === "contradicted") problems.push(`${r.type}: declared at ${show(r.declared)}, but ${r.writers.join(", ")} write it, which places it at ${show(r.computed)}; correct the declaration in ${DATA_MODEL} or the writers`);
    if (r.verdict === "no-writer" && !noWriter.has(r.type)) problems.push(`${r.type}: no element is declared to write it, so its owner ${show(r.declared)} is not proved, and it is not listed under no_writer in ${BASELINE}; declare its writer`);
    if (r.verdict === "unproved" && !unproved.has(r.type)) problems.push(`${r.type}: declared at ${show(r.declared)}, above ${show(r.computed)} where its known writers ${r.writers.join(", ")} place it, and it is not listed under unproved in ${BASELINE}; declare the other writers or lower the declaration`);
  }
  for (const [list, name, verdict] of [[noWriter, "no_writer", "no-writer"], [unproved, "unproved", "unproved"]] as const) {
    for (const t of list) {
      const r = by.get(t);
      if (!r) problems.push(`${t}: listed under ${name} in ${BASELINE} but it is not a placed record type`);
      else if (name === "no_writer" && r.verdict === "unproved") problems.push(`${t}: listed under ${name} in ${BASELINE} but it is now unproved; move it to unproved (--shrunk prints the lists with it moved)`);
      else if (r.verdict !== verdict && r.verdict !== "contradicted") problems.push(`${t}: listed under ${name} in ${BASELINE} but it is now ${r.verdict}; remove it (--shrunk prints the lists without it)`);
    }
  }
  return problems;
};

/** The baseline with every entry dropped that no longer holds, and a type whose first writers place it below its
 *  declared owner moved from no_writer to unproved. Never adds a type the lists do not hold. Pure. */
export const shrink = (rows: readonly Placement[], baseline: Baseline): Baseline => {
  const verdict = new Map(rows.map((r) => [r.type, r.verdict]));
  return {
    ...baseline,
    no_writer: baseline.no_writer.filter((t) => verdict.get(t) === "no-writer"),
    unproved: [...new Set([...baseline.no_writer, ...baseline.unproved])].filter((t) => verdict.get(t) === "unproved").sort(byString),
  };
};

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Reads what the check needs from the shipped modules and the data model. */
export const shippedSource = Effect.fn("shippedSource")(function* (): Effect.fn.Return<Source, NaiveError, "kernel/Files"> {
  const load = <T>(what: string, f: () => Promise<T>) => Effect.tryPromise({ try: f, catch: (e) => new CannotRun({ message: `${what}: ${String(e)}` }) });
  const { shippedInput } = yield* load("element-graph.ts", () => import("../engine/element-graph.ts"));
  const { pcfElements } = yield* load("pcf-elements.ts", () => import("../functions/metamodel/pcf-elements.ts"));
  const input = yield* shippedInput();
  const model = yield* readJson(join(ROOT, DATA_MODEL));
  const records = isObject(model) && Array.isArray(model.records) ? model.records.filter(isObject) : [];
  const declared = records.flatMap((r): DeclaredIn[] => (typeof r.id === "string" && typeof r.level === "string"
    ? [{ id: r.id, function: typeof r.function === "string" ? r.function : null, level: r.level, data: typeof r.data === "string" ? r.data : undefined, writer: typeof r.writer === "string" ? r.writer : undefined }] : []));
  return { elements: input.elements, functions: input.functions, workflows: input.workflows, routes: input.records, contracts: pcfElements, declared };
});

const check = Effect.fnUntraced(function* (mode: "check" | "shrunk" | "json"): Effect.fn.Return<void, NaiveError, "kernel/Files"> {
  const source = yield* shippedSource();
  const rows = placements(source);
  if (mode === "json") return yield* out(JSON.stringify(rows, null, 2));
  const raw = yield* readJson(join(ROOT, BASELINE));
  if (!isObject(raw) || !Array.isArray(raw.no_writer) || !Array.isArray(raw.unproved)) return yield* new CannotRun({ message: `${BASELINE}: no no_writer and unproved lists` });
  const baseline = raw as unknown as Baseline;
  if (mode === "shrunk") return yield* out(JSON.stringify(shrink(rows, baseline), null, 2));
  const problems = [...placementProblems(rows, baseline), ...projectedProblems(source)];
  if (handOver(problems, `${rows.length} record types inside the box`)) return;
  if (problems.length > 0) {
    for (const p of problems.slice(0, 50)) yield* out(`FAIL  ${p}`);
    return yield* new Refused({ rule: "record-placement", message: `${problems.length} record placement problems` });
  }
  const count = (v: Placement["verdict"]): number => rows.filter((r) => r.verdict === v).length;
  yield* out(`pass  ${rows.length} record types inside the box: ${count("proved")} owners proved from their writers, ${count("unproved")} above their known writers, ${count("no-writer")} with no declared writer, none contradicted and none past the lists`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--json") ? "json" : process.argv.includes("--shrunk") ? "shrunk" : "check"));
}
