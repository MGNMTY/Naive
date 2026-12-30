// What an element module may import (EE-483). An element names a thing by importing it, so the import lines of an
// element module are its references, and this check holds them to four rules:
//
//   1. a handle of an element in its own function: always;
//   2. a handle of an element in another function: only in a level 1 module, because only level 1 crosses functions;
//   3. the full module of another element: only its own parent's module, for what the parent hands down;
//   4. a record type module, the metamodel, the element id module and the record type helpers: always; its function's level 1 contract module:
//      only in the level 1 module. Anything else is refused.
//
// Rule 2 starts with the arrows a model proposed in 2026-12, which cross functions below level 1. They are counted
// per function in packages/naive/src/checks/element-imports.json, a baseline that only shrinks. Rules 3 and 4 have no list.
//
//   node packages/naive/src/checks/check-element-imports.ts         check
//   node packages/naive/src/checks/check-element-imports.ts --lower > packages/naive/src/checks/element-imports.json
//                                                                   print the baseline lowered to today's counts, never raised
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { elementModules } from "./element-modules.ts";
import { handOver } from "../../../effect-base/src/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
export const FUNCTIONS = "packages/naive/src/functions";
export const BASELINE = "packages/naive/src/checks/element-imports.json";

export type Baseline = { says: string, cross_function: Record<string, number> };
export type Source = { readonly fn: string, readonly file: string, readonly text: string };
export type Finding = { readonly rule: "cross-function" | "full-import" | "not-allowed", readonly fn: string, readonly file: string, readonly detail: string };

/** The element a module is named for: p5-1-1.ts holds 5.1.1 and what is below it; p5-0.ts holds the function. */
export const elementOf = (file: string): string => file.replace(/^p/, "").replace(/\.ts$/, "").replaceAll("-", ".");
/** Its level: 5.0 is 1, 5.1 is 2, 5.1.1 is 3. */
export const levelOf = (id: string): number => id.endsWith(".0") ? 1 : id.split(".").length;
/** Its parent's module in the same folder, or null for the function itself. */
export const parentFile = (id: string): string | null => {
  const level = levelOf(id);
  if (level === 1) return null;
  const parts = id.split(".");
  return level === 2 ? `p${parts[0]}-0.ts` : `p${parts.slice(0, -1).join("-")}.ts`;
};

const IMPORT = /^import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+"([^"]+)";$/gm;
const ALWAYS = [/^\.\.\/\.\.\/\.\.\/core\/element-id\.ts$/, /^\.\.\/\.\.\/metamodel\/(?:pairs\/)?[a-z-]+\.ts$/, /^\.\.\/\.\.\/\.\.\/records\/record-type\.ts$/, /^\.\.\/\.\.\/\.\.\/records\/types\/[a-z0-9-]+\.record\.ts$/, /^\.\/handles\.ts$/, /^\.\.\/\.\.\/shared\/owed\.ts$/];

/** Every import of every element module that breaks a rule. Pure. */
export const importFindings = (sources: readonly Source[]): Finding[] => {
  const findings: Finding[] = [];
  for (const s of sources) {
    const id = elementOf(s.file);
    for (const m of s.text.matchAll(IMPORT)) {
      const names = (m[1] ?? "").split(",").map((n) => n.trim()).filter(Boolean);
      const from = m[2] ?? "";
      if (ALWAYS.some((r) => r.test(from))) continue;
      if (from === "../level-1-contract.ts" && levelOf(id) === 1) continue; // the function's own contract, which its level 1 element declares
      const other = /^\.\.\/\.\.\/([a-z-]+)\/pcf\/handles\.ts$/.exec(from);
      if (other) {
        if (levelOf(id) !== 1) for (const n of names) findings.push({ rule: "cross-function", fn: s.fn, file: s.file, detail: `${id} is level ${levelOf(id)} and names ${n} of ${other[1]}; only level 1 crosses functions` });
        continue;
      }
      const handed = /^\.\/p([0-9-]+)\.from-parent\.ts$/.exec(from)?.[1]?.replaceAll("-", ".");
      if (handed !== undefined) {
        if (id !== handed && !id.startsWith(`${handed}.`)) findings.push({ rule: "full-import", fn: s.fn, file: s.file, detail: `${id} imports what ${handed} hands down to the elements inside it, and it is not one of them` });
        continue;
      }
      const full = /^\.\/(p[0-9-]+\.ts)$/.exec(from);
      if (full) {
        if (full[1] !== parentFile(id)) findings.push({ rule: "full-import", fn: s.fn, file: s.file, detail: `${id} imports the full module ${full[1]}; an element imports only its parent's module (${parentFile(id) ?? "none: a function has no parent module"}) and names every other element by its handle` });
        continue;
      }
      findings.push({ rule: "not-allowed", fn: s.fn, file: s.file, detail: `${id} imports ${from}, which an element module may not import` });
    }
  }
  return findings;
};

/** Cross-function names below level 1, per function. */
export const crossCounts = (findings: readonly Finding[]): Record<string, number> => {
  const c: Record<string, number> = {};
  for (const f of findings) if (f.rule === "cross-function") c[f.fn] = (c[f.fn] ?? 0) + 1;
  return c;
};

/** The problems: every full import and refused import, and a function whose cross-function count is past the baseline. Pure. */
export const importProblems = (findings: readonly Finding[], baseline: Baseline): string[] => [
  ...findings.filter((f) => f.rule !== "cross-function").map((f) => `${f.fn}/pcf/${f.file}: ${f.detail}`),
  ...Object.entries(crossCounts(findings)).flatMap(([fn, n]) => n > (baseline.cross_function[fn] ?? 0)
    ? [`${fn}: ${n} names of another function's elements below level 1, more than the baseline ${baseline.cross_function[fn] ?? 0} in ${BASELINE}; the newest: ${findings.filter((f) => f.fn === fn && f.rule === "cross-function").at(-1)?.detail ?? ""}`] : []),
];

const check = Effect.fnUntraced(function* (lower: boolean, print: boolean): Effect.fn.Return<void, CannotRun | Refused, "kernel/Files"> {
  const fs = yield* VentureFs;
  const io = <A, E, R>(e: Effect.Effect<A, E, R>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  const sources = (yield* io(elementModules(join(ROOT, FUNCTIONS)))).filter((m) => m.home === "pcf");
  const findings = importFindings(sources);
  const now = crossCounts(findings);
  const read = io(fs.readText(join(ROOT, BASELINE))).pipe(Effect.map((t) => JSON.parse(t) as Baseline));
  const baseline = yield* read;
  if (lower) {
    // Printed, never written: redirect it into the baseline file. A count only goes down.
    yield* out(JSON.stringify({ ...baseline, cross_function: Object.fromEntries(Object.entries(baseline.cross_function).map(([fn, cap]) => [fn, Math.min(cap, now[fn] ?? 0)])) }, null, 2));
    return;
  }
  if (print) for (const [fn, n] of Object.entries(now)) yield* out(`${String(n).padStart(5)}  ${fn}`);
  const problems = importProblems(findings, baseline);
  if (handOver(problems, `${sources.length} element modules`)) return;
  if (problems.length > 0) {
    for (const p of problems.slice(0, 50)) yield* out(`FAIL  ${p}`);
    return yield* new Refused({ rule: "element-imports", message: `${problems.length} element import problems` });
  }
  const total = Object.values(now).reduce((a, b) => a + b, 0);
  yield* out(`pass  ${sources.length} element modules: every full import is the parent's module, nothing else is imported, and ${total} names of another function's elements below level 1 are none past the baseline`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--lower"), process.argv.includes("--counts")));
}
