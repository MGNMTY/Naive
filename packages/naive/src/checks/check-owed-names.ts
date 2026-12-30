// Every owed name (EE-483): a name an element or a program uses for a thing that has no module to import yet
// (`owed` in packages/naive/src/records/record-type.ts). This check reads the values the element and program modules
// export, not their text, so a name reached through a constant, a contract or a proposal is found where it is used.
// It groups what it finds by kind and by the function whose element names it, and it fails on three things:
//
//   exists    the owed thing has a module now, so the module that owes it must import the real one;
//   two kinds one name is owed as two kinds of thing, except a derived record type and the computation behind it,
//             which one computed output names together;
//   stale     packages/naive/src/checks/owed-names.json does not hold today's counts.
//
// The counts go up as elements' holes fill and down as modules are built, so the file is a report and not a ceiling.
//
//   node packages/naive/src/checks/check-owed-names.ts            check, and print the counts and the list
//   node packages/naive/src/checks/check-owed-names.ts --json     the same as one JSON object, with every place
//   node packages/naive/src/checks/check-owed-names.ts --report > packages/naive/src/checks/owed-names.json
//                                                                 print the report file, to write it again
//
// Its step in test.ts names the two folders it reads after the script. The check takes no notice of them: the quick
// check runs a step when a file under a folder it names changes, and nothing here names each element module.
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { isProposed, isVerified } from "../functions/metamodel/element.ts";
import { isComputation } from "../records/computation.ts";
import { isOwed, type Owed } from "../records/record-type.ts";
import { handOver } from "../../../effect-base/src/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

export const REPORT = "packages/naive/src/checks/owed-names.json";
export const TYPES = "packages/naive/src/records/types";
const DEPARTMENTS = "packages/naive/src/functions/departments.json";

export type Kind = Owed<string>["owed"];

/**
 * The module an element imports once the owed thing is built, per kind, or null where no kind of module gives one yet.
 * A control names a record type or a rule, so a record type of its name is the real thing. A new kind of owed name
 * does not compile until it has its line here.
 */
const IMPORTED_AS: Readonly<Record<Kind, "record type" | "computation" | null>> = {
  "record-type": "record type", control: "record type", computation: "computation",
  "document-kind": null, role: null, trigger: null, decision: null, request: null,
};
const KINDS = Object.keys(IMPORTED_AS) as Kind[];

/** One value the check reads whole: an element or a program, its id, and the function it belongs to. */
export type Root = { readonly id: string, readonly fn: string, readonly value: unknown };

/** One place an owed name is used. */
export type Use = {
  readonly id: string, readonly kind: Kind, readonly why: string, readonly words?: string,
  readonly fn: string, readonly at: string,
  /** Set on a computation that a computed output names beside the owed record type it works out, both under one name. */
  readonly derives?: true,
};

/** What a walk over the roots finds: every use of an owed name, and every real computation, by id, with a place that imports it. */
export type Found = { readonly uses: readonly Use[], readonly computations: ReadonlyMap<string, string> };

/** The things that have a module an element can import: record types by id, computations by id with a place that imports each. */
export type Real = { readonly records: ReadonlySet<string>, readonly computations: ReadonlyMap<string, string> };

/** How many different names each function owes, per kind. A kind nobody owes is left out. */
export type Counts = Readonly<Record<string, Readonly<Partial<Record<Kind, number>>>>>;
export type Report = { readonly says: string, readonly counts: Counts };

/** One owed thing: a name and its kind, the functions that owe it and every place it is used. */
export type OwedThing = { readonly id: string, readonly kind: Kind, readonly functions: readonly string[], readonly at: readonly string[], readonly whys: readonly string[] };

/** Every owed name and every real computation in the roots' values. A root met inside another root is read once, as itself. Pure. */
export const findOwed = (roots: readonly Root[]): Found => {
  const whole = new Set(roots.map((r) => r.value));
  const uses: Use[] = [];
  const computations = new Map<string, string>();
  for (const root of roots) {
    const walk = (v: unknown, path: string, derives: boolean): void => {
      if (isProposed(v) || isVerified(v)) return walk(v.value, path, false);
      if (typeof v !== "object" || v === null) return;
      const at = `${root.id} ${path}`;
      if (isOwed(v)) {
        uses.push({ id: v.id, kind: v.owed, why: v.why, ...(v.words === undefined ? {} : { words: v.words }), fn: root.fn, at, ...(derives ? { derives } : {}) });
        return;
      }
      if (isComputation(v) && !computations.has(v.id)) computations.set(v.id, at);
      const slots = v as Readonly<Record<string, unknown>>;
      for (const [key, x] of Object.entries(slots)) if (!whole.has(x)) walk(x, path === "" ? key : `${path}.${key}`, key === "by" && worksOut(x, slots["record"]));
    };
    walk(root.value, "", false);
  }
  return { uses, computations };
};

/** Whether a computed output's owed computation carries the name of the owed record type the output is of. */
const worksOut = (by: unknown, record: unknown): boolean =>
  isOwed(by) && by.owed === "computation" && isOwed(record) && record.owed === "record-type" && record.id === by.id;

/** The uses gathered into one entry per name and kind, by kind and then by name. Pure. */
export const thingsOf = (uses: readonly Use[]): OwedThing[] => {
  const things = new Map<string, Use[]>();
  for (const u of uses) things.set(`${u.kind} ${u.id}`, [...(things.get(`${u.kind} ${u.id}`) ?? []), u]);
  const each = <T>(of: readonly Use[], get: (_u: Use) => T): T[] => [...new Set(of.map(get))];
  return [...things.values()]
    .map((of) => ({ id: of[0]!.id, kind: of[0]!.kind, functions: each(of, (u) => u.fn), at: each(of, (u) => u.at), whys: each(of, (u) => u.why) }))
    .toSorted((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || (a.id < b.id ? -1 : 1));
};

/** The counts of the report: names per function and kind, functions in the order the roots give them. Pure. */
export const countsOf = (uses: readonly Use[]): Counts => {
  const things = thingsOf(uses);
  const owes = (fn: string, kind: Kind): number => things.filter((t) => t.kind === kind && t.functions.includes(fn)).length;
  return Object.fromEntries([...new Set(uses.map((u) => u.fn))].map((fn) =>
    [fn, Object.fromEntries(KINDS.map((k) => [k, owes(fn, k)] as const).filter(([, n]) => n > 0))]));
};

/** Every owed name that contradicts the code: its thing has a module, or it is owed as two kinds. Pure. */
export const contradictions = (uses: readonly Use[], real: Real): string[] => {
  const things = thingsOf(uses);
  const exists = things.flatMap((t) => {
    const as = IMPORTED_AS[t.kind], at = `${t.id} is owed as a ${t.kind} at ${t.at.join(", ")}`;
    if (as === "record type" && real.records.has(t.id)) return [`${at}, and ${TYPES}/${t.id}.record.ts gives the real one: import it`];
    if (as === "computation" && real.computations.has(t.id)) return [`${at}, and ${real.computations.get(t.id)} names the real one: import it`];
    return [];
  });
  const derived = new Set(uses.filter((u) => u.derives).map((u) => u.id));
  const twice = [...new Set(things.map((t) => t.id))].flatMap((id) => {
    const as = things.filter((t) => t.id === id && !(t.kind === "computation" && derived.has(id)));
    return as.length < 2 ? [] : [`${id} is owed as two kinds of thing: ${as.map((t) => `a ${t.kind} at ${t.at.join(", ")}`).join(", and ")}; one name stands for one thing, so rename one or settle which it is`];
  });
  return [...exists, ...twice];
};

/** Where the committed report differs from today's counts, one line per function and kind. Pure. */
export const staleProblems = (report: Report, now: Counts): string[] =>
  [...new Set([...Object.keys(report.counts), ...Object.keys(now)])].flatMap((fn) => KINDS.flatMap((k) => {
    const was = report.counts[fn]?.[k] ?? 0, is = now[fn]?.[k] ?? 0;
    return was === is ? [] : [`${fn}: ${k} is ${was} in ${REPORT} and ${is} in the code: write the report again (--report > ${REPORT})`];
  }));

const SAYS = "How many different names each function's elements and programs use for things that have no module yet, per kind (EE-483). Written by packages/naive/src/checks/check-owed-names.ts --report, and the check fails when a count here is not today's. The counts go up as element holes fill and down as modules are built, so this is a report and not a ceiling.";

const names = (n: number, one: string): string => `${n} ${one}${n === 1 ? "" : "s"}`;

/** The list a person reads: each kind, and under it each function of `order` with the names it owes. Pure. */
const listOf = (things: readonly OwedThing[], order: readonly string[]): string[] => KINDS.flatMap((k) => {
  const of = things.filter((t) => t.kind === k);
  if (of.length === 0) return [];
  return [`${k} (${names(of.length, "name")}, ${names(placesOf(of), "place")})`, ...order.flatMap((fn) => {
    const ids = of.filter((t) => t.functions.includes(fn)).map((t) => t.id);
    return ids.length === 0 ? [] : [`  ${fn} (${ids.length}): ${ids.join(", ")}`];
  })];
});
const placesOf = (things: readonly OwedThing[]): number => things.reduce((n, t) => n + t.at.length, 0);

/** Every element and program module's value, with the function each belongs to; the business itself belongs to none. */
const readRoots = Effect.fnUntraced(function* (): Effect.fn.Return<Root[], CannotRun, "kernel/Files"> {
  const load = <T>(what: string, f: () => Promise<T>) => Effect.tryPromise({ try: f, catch: (e) => new CannotRun({ message: `${what}: ${String(e)}` }) });
  const { pcfElements } = yield* load("pcf-elements.ts", () => import("../functions/metamodel/pcf-elements.ts"));
  const { allPrograms } = yield* load("programs.ts", () => import("../functions/programs.ts"));
  const { departments } = yield* readJson<{ departments: { id: string, apqc: { id: string } }[] }>(DEPARTMENTS);
  const fnOf = new Map(departments.map((d) => [d.apqc.id.split(".")[0], d.id]));
  const fn = (id: string): string => fnOf.get(id.split(".")[0]) ?? "business";
  return [...pcfElements.map((e) => ({ id: e.id, fn: fn(e.id), value: e })), ...allPrograms.map((p) => ({ id: `program ${p.id}`, fn: fn(p.id), value: p }))];
});

const readJson = Effect.fnUntraced(function* <T>(path: string): Effect.fn.Return<T, CannotRun, "kernel/Files"> {
  const text = yield* (yield* VentureFs).readText(join(ROOT, path)).pipe(Effect.mapError((e) => new CannotRun({ message: `${path}: ${String(e)}` })));
  return yield* Effect.try({ try: () => JSON.parse(text) as T, catch: () => new CannotRun({ message: `${path}: not JSON` }) });
});

const check = Effect.fnUntraced(function* (as: "text" | "json" | "report"): Effect.fn.Return<void, CannotRun | Refused, "kernel/Files"> {
  const { uses, computations } = findOwed(yield* readRoots());
  const now = countsOf(uses);
  // Printed, never written, and before the old report is read: the redirect has emptied that file already.
  if (as === "report") return yield* out(JSON.stringify({ says: SAYS, counts: now } satisfies Report, null, 2));
  const files = yield* (yield* VentureFs).list(join(ROOT, TYPES)).pipe(Effect.mapError((e) => new CannotRun({ message: `${TYPES}: ${String(e)}` })));
  const records = new Set(files.flatMap((f) => f.endsWith(".record.ts") ? [f.slice(0, -".record.ts".length)] : []));
  const problems = [...contradictions(uses, { records, computations }), ...staleProblems(yield* readJson<Report>(REPORT), now)];
  if (handOver(problems)) return;
  const things = thingsOf(uses);
  const kinds = KINDS.map((k) => [k, things.filter((t) => t.kind === k)] as const).filter(([, of]) => of.length > 0);
  if (as === "json") {
    yield* out(JSON.stringify({
      names: things.length, places: placesOf(things),
      by_kind: Object.fromEntries(kinds.map(([k, of]) => [k, { names: of.length, places: placesOf(of) }])),
      by_function: now, owed: things, problems,
    }, null, 2));
  } else for (const line of problems.length > 0 ? problems.map((p) => `FAIL  ${p}`) : listOf(things, Object.keys(now))) yield* out(line);
  if (problems.length > 0) return yield* new Refused({ rule: "owed-names", message: `${names(problems.length, "problem")} with the owed names or their report` });
  if (as === "text") yield* out(`pass  ${names(things.length, "owed name")} at ${names(placesOf(things), "place")} (${kinds.map(([k, of]) => `${of.length} ${k}`).join(", ")}): none has a module to import, none is owed as two kinds, and ${REPORT} holds today's counts`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  await runMain(check(args.includes("--report") ? "report" : args.includes("--json") ? "json" : "text"));
}
