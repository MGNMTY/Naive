// No string stands for a thing (EE-483). A thing (a record type, an element, a role, a document kind, a computation)
// is named by importing its module or its handle; a string is only for words a person reads. This check counts the
// places that still name a thing by a string, by kind, and holds each count to a baseline that only shrinks:
//
//   program-writes     a string in a program module's `writes` (a route pattern such as "assets/leases/[id]")
//   program-requires   a string in a program module's `requires` (a program key such as "assets/10.1.1")
//   element-role       a string `role` in an element module's mechanism (no role module is imported)
//   element-ref        a string `ref` in an element module's control or trigger
//   record-field       a reference field the data model declares (`refs`) that no check resolves (`checked_by`)
//
// Element parents and arrows are not here: they are handles already, and a string there fails the type check.
//
//   node packages/naive/src/checks/check-string-references.ts          check
//   node packages/naive/src/checks/check-string-references.ts --counts print today's counts as well
//   node packages/naive/src/checks/check-string-references.ts --lower > packages/naive/src/checks/string-references.json
//                                                                      print the baseline lowered to today's counts, never raised
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
export const FUNCTIONS = "packages/naive/src/functions";
export const DATA_MODEL = "packages/naive/src/records/data-model.json";
export const BASELINE = "packages/naive/src/checks/string-references.json";

export const KINDS = ["program-writes", "program-requires", "element-role", "element-ref", "record-field"] as const;
export type Kind = typeof KINDS[number];
export type Counts = Record<Kind, number>;
export type Baseline = { says: string, counts: Counts };
export type Source = { readonly home: "programs" | "pcf", readonly file: string, readonly text: string };
export type DataModel = { readonly records: readonly { readonly id: string, readonly refs?: readonly { readonly field: string, readonly to: string, readonly checked_by?: string }[] }[] };

const strings = (text: string): number => (text.match(/"(?:[^"\\]|\\.)*"/g) ?? []).length;
/** The text between the bracket that follows `key:` and its match, for each time the key appears. */
const after = (text: string, key: RegExp, open: string, close: string): string[] => {
  const found: string[] = [];
  for (const m of text.matchAll(key)) {
    const start = text.indexOf(open, (m.index ?? 0) + m[0].length - 1);
    if (start < 0) continue;
    let depth = 0;
    for (let i = start; i < text.length; i++) {
      if (text[i] === open) depth++;
      else if (text[i] === close && --depth === 0) { found.push(text.slice(start + 1, i)); break; }
    }
  }
  return found;
};

/** How many times each kind of thing is still named by a string. Pure. */
export const stringReferences = (sources: readonly Source[], model: DataModel): Counts => {
  const c: Counts = { "program-writes": 0, "program-requires": 0, "element-role": 0, "element-ref": 0, "record-field": 0 };
  for (const s of sources) {
    if (s.home === "programs") {
      for (const body of after(s.text, /^\s*writes:\s*\[/gm, "[", "]")) c["program-writes"] += strings(body);
      for (const body of after(s.text, /^\s*requires:\s*\{/gm, "{", "}")) c["program-requires"] += strings(body);
    } else {
      c["element-role"] += (s.text.match(/"?\brole"?\s*:\s*"/g) ?? []).length;
      c["element-ref"] += (s.text.match(/"?\bref"?\s*:\s*"/g) ?? []).length;
    }
  }
  for (const r of model.records) for (const ref of r.refs ?? []) if (!ref.checked_by) c["record-field"]++;
  return c;
};

/** Which home a file below `functions/` is one of, or null: a process's program in its own folder, or an element module in its function's `pcf/`. Pure. */
export const homeOf = (file: string): Source["home"] | null =>
  /^[^/]+\/(?:\d[^/]*\/)+program\.ts$/.test(file) ? "programs" : /^[^/]+\/pcf\/p[0-9-]+\.ts$/.test(file) ? "pcf" : null;

/** A kind whose count is past its baseline. Pure. */
export const stringProblems = (now: Counts, baseline: Baseline): string[] => KINDS.flatMap((k) => now[k] > (baseline.counts[k] ?? 0)
  ? [`${k}: ${now[k]} strings stand for a thing, more than the baseline ${baseline.counts[k] ?? 0} in ${BASELINE}; name the thing by importing its module or handle`] : []);

const check = Effect.fnUntraced(function* (lower: boolean, print: boolean): Effect.fn.Return<void, CannotRun | Refused, "kernel/Files"> {
  const fs = yield* VentureFs;
  const io = <A, E>(e: Effect.Effect<A, E>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  const sources: Source[] = [];
  for (const file of yield* io(fs.listTree(join(ROOT, FUNCTIONS)))) {
    const home = homeOf(file);
    if (home) sources.push({ home, file, text: yield* io(fs.readText(join(ROOT, FUNCTIONS, file))) });
  }
  const model = JSON.parse(yield* io(fs.readText(join(ROOT, DATA_MODEL)))) as DataModel;
  const baseline = JSON.parse(yield* io(fs.readText(join(ROOT, BASELINE)))) as Baseline;
  const now = stringReferences(sources, model);
  if (lower) {
    // Printed, never written: redirect it into the baseline file. A count only goes down.
    yield* out(JSON.stringify({ ...baseline, counts: Object.fromEntries(KINDS.map((k) => [k, Math.min(baseline.counts[k] ?? 0, now[k])])) }, null, 2));
    return;
  }
  if (print) for (const k of KINDS) yield* out(`${String(now[k]).padStart(5)}  ${k}`);
  const problems = stringProblems(now, baseline);
  if (problems.length > 0) {
    for (const p of problems) yield* out(`FAIL  ${p}`);
    return yield* new Refused({ rule: "string-references", message: `${problems.length} kinds of string reference grew` });
  }
  yield* out(`pass  ${KINDS.map((k) => `${now[k]} ${k}`).join(", ")}: none past the baseline`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--lower"), process.argv.includes("--counts")));
}
