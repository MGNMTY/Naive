// A program names a record type by importing its module, never by writing out the route its records are kept at
// (EE-483, "no string stands for a thing"). check-string-references.ts holds a program's own `writes` and `requires`;
// it never read the guards, checks and tasks, so two pull requests the day after the rule (1458 and 1551, 2026-12-22)
// added 104 such strings while it printed "0 program-writes". This check reads those.
//
// It reads every file under packages/naive/src/functions that imports the program shapes (engine/program/program.ts or
// acts.ts), wherever the file sits, and takes each string whose whole text is a record route: `strategy/problem`,
// `strategy/problem/[id]`. A route of one word (`product`) is also an ordinary word, so it counts only where a place
// goes: in has(), every(), recordsOf() and records.get(), and in reads, mayRead, writes, judges and of.
//
// The strings on main when the check started are in program-places.json, by process and place, so taking one away
// makes no room for another. The list may only shrink.
//
//   node packages/naive/src/checks/check-program-places.ts           check
//   node packages/naive/src/checks/check-program-places.ts --lower   print the list lowered to today's strings, never raised
//
// What it does not see: a route put together from pieces, and a place in a file that imports neither shape.
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import ts from "typescript";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { handOver } from "../../../effect-base/src/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
export const FUNCTIONS = "packages/naive/src/functions";
export const BASELINE = "packages/naive/src/checks/program-places.json";

/** One string that stands for a record type: where it is, the process it belongs to, the route as written without `/[id]`, and the type kept there. */
export type Found = { readonly file: string; readonly line: number; readonly process: string; readonly place: string; readonly type: string };
/** Strings by process and place. */
export type Places = Readonly<Record<string, Readonly<Record<string, number>>>>;
export type Baseline = { readonly says: string; readonly places: Places };

const CALLS = new Set(["has", "every", "recordsOf"]);
const SLOTS = new Set(["reads", "mayRead", "writes", "judges", "of"]);

/** True for a file written with the program shapes. Pure. */
export const namesProgram = (text: string): boolean => /from "[^"]*engine\/program\/(?:program|acts)\.ts"/.test(text);

/** The process a file belongs to, by the number in its name or in its folders, else the file itself. Pure. */
export const processOf = (file: string): string =>
  /\/p(\d+-\d+-\d+)\.ts$/.exec(file)?.[1]?.replaceAll("-", ".") ?? /\/(\d+\.\d+\.\d+)-[^/]*\//.exec(file)?.[1] ?? file;

/** Whether a string stands where a program puts a place. */
const inPlace = (n: ts.Node): boolean => {
  const p = n.parent;
  if (ts.isArrayLiteralExpression(p)) return inPlace(p);
  if (ts.isPropertyAssignment(p)) return p.initializer === n && SLOTS.has(p.name.getText());
  if (!ts.isCallExpression(p)) return false;
  const f = p.expression;
  return ts.isIdentifier(f) ? CALLS.has(f.text) : ts.isPropertyAccessExpression(f) && f.name.text === "get" && /(?:^|\.)records$/.test(f.expression.getText());
};

/** Every string of one file that stands for a record type. `types` maps a record route to its type's id. Pure. */
export const placesIn = (file: string, text: string, types: ReadonlyMap<string, string>): Found[] => {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const found: Found[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return;
    if (ts.isStringLiteralLike(n)) {
      const place = n.text.replace(/\/\[id\]$/, ""), type = types.get(place);
      if (type !== undefined && (place.includes("/") || inPlace(n))) found.push({ file, line: source.getLineAndCharacterOfPosition(n.getStart()).line + 1, process: processOf(file), place, type });
    }
    ts.forEachChild(n, visit);
  };
  visit(source);
  return found;
};

/** How often each process writes each place, sorted. Pure. */
export const tally = (found: readonly Pick<Found, "process" | "place">[]): Places => {
  const by: Record<string, Record<string, number>> = {};
  for (const f of found.toSorted((a, b) => a.process.localeCompare(b.process, "en", { numeric: true }) || a.place.localeCompare(b.place, "en"))) {
    const p = by[f.process] ??= {};
    p[f.place] = (p[f.place] ?? 0) + 1;
  }
  return by;
};

const exportOf = (type: string): string => type.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");

/** Each place written more often than the list allows, named by its last string, and each entry the code has gone below. Pure. */
export const placeProblems = (found: readonly Found[], listed: Places): string[] => {
  const now = tally(found);
  const over = Object.entries(now).flatMap(([process, places]) => Object.entries(places).flatMap(([place, n]) => {
    const was = listed[process]?.[place] ?? 0, last = found.findLast((f) => f.process === process && f.place === place);
    return n > was && last ? [`${last.file}:${last.line}: ${process} names the record type ${last.type} by the string "${place}"${was ? ` (${n} times, ${was} listed)` : ""}; import ${exportOf(last.type)} from packages/naive/src/records/types/${last.type}.record.ts and work its place out from it (placeRouteOf in packages/naive/src/engine/program/facts.ts)`] : [];
  }));
  const under = Object.entries(listed).flatMap(([process, places]) => Object.entries(places).flatMap(([place, was]) => {
    const n = now[process]?.[place] ?? 0;
    return n < was ? [`${process}: "${place}" is listed ${was} times and written ${n}; lower the list: node packages/naive/src/checks/check-program-places.ts --lower prints it`] : [];
  }));
  return [...over, ...under];
};

/** The list lowered to today's strings: an entry goes down or away, never up. Pure. */
export const lowered = (now: Places, listed: Places): Places => Object.fromEntries(Object.entries(listed).flatMap(([process, places]) => {
  const kept = Object.entries(places).flatMap(([place, was]) => { const n = Math.min(was, now[process]?.[place] ?? 0); return n > 0 ? [[place, n] as const] : []; });
  return kept.length ? [[process, Object.fromEntries(kept)] as const] : [];
}));

const check = Effect.fnUntraced(function* (lower: boolean): Effect.fn.Return<void, CannotRun | Refused, "kernel/Files"> {
  const fs = yield* VentureFs;
  const io = <A, E>(e: Effect.Effect<A, E>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  const { routes } = yield* io(Effect.tryPromise(() => import("../records/routes/routes.ts")));
  const types = new Map(routes().flatMap((r) => r.kind === "record" && !r.route.endsWith("/[id]") ? [[r.route, r.record] as const] : []));
  const found: Found[] = [];
  let read = 0;
  for (const name of yield* io(fs.listTree(join(ROOT, FUNCTIONS)))) {
    if (!name.endsWith(".ts") || name.endsWith("-test.ts") || name.endsWith("-for-tests.ts")) continue;
    const text = yield* io(fs.readText(join(ROOT, FUNCTIONS, name)));
    if (!namesProgram(text)) continue;
    read++;
    found.push(...placesIn(`${FUNCTIONS}/${name}`, text, types));
  }
  const baseline = JSON.parse(yield* io(fs.readText(join(ROOT, BASELINE)))) as Baseline;
  if (lower) return yield* out(JSON.stringify({ ...baseline, places: lowered(tally(found), baseline.places) }, null, 2));
  const problems = placeProblems(found, baseline.places);
  if (handOver(problems, `${read} program files read`)) return;
  if (problems.length > 0) {
    for (const p of problems) yield* out(`FAIL  ${p}`);
    return yield* new Refused({ rule: "program-places", message: `${problems.length} record types named by a string` });
  }
  yield* out(`pass  ${read} program files read; ${found.length} strings still name a record type, in ${Object.keys(tally(found)).length} processes, all listed in ${BASELINE}`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--lower")));
}
