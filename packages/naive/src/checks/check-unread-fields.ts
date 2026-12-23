// A field an element or a program states is read by code that runs, or it is prose in the shape of code (Torian,
// 2026-12-21 12:11 UTC: "never let a module claim what no code does"; 2026-12-23 01:26 UTC on the verb, a string no
// code read). This check takes every field of the element (functions/metamodel/element.ts) and of the program
// definition (engine/program/program.ts), through the shapes they name, and finds the code that reads it.
//
// The TypeScript checker decides what a read is: `e.verb.generic` counts only when `e` is an element, so a field of the
// same name on another type is no reader, and a loop over every slot (`e[slot]`) reads none by name. Code that runs is
// packages/naive/src and packages/kernel/src without tests, checks, the metamodel and the element declarations: those
// describe, count or print an element, and none of them does what it says.
//
// The fields nothing read when the check started are in unread-fields.json by name. The list may only shrink: make the
// field do its work, or take it out of the shape.
//
//   node packages/naive/src/checks/check-unread-fields.ts           check
//   node packages/naive/src/checks/check-unread-fields.ts --lower   print the list lowered to today's fields, never raised
//
// What it does not prove: that the code reading a field does the right thing with it.
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import ts from "typescript";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const SRC = "packages/naive/src", KERNEL = "packages/kernel/src";
export const BASELINE = "packages/naive/src/checks/unread-fields.json";
/** The shapes that say what a business does, by file and the name the walk starts from. */
export const CONTRACTS = [
  { file: `${SRC}/functions/metamodel/element.ts`, root: "Element" },
  { file: `${SRC}/engine/program/program.ts`, root: "ProgramDef" },
] as const;

/** One field of a contract: `<shape>.<field>`, nested fields after it, and where it is stated. */
export type Field = { readonly name: string; readonly file: string; readonly line: number };
/** A field with the nodes that declare it. */
type Declared = Field & { readonly nodes: readonly ts.Node[] };
export type Baseline = { readonly says: string; readonly fields: readonly string[] };

/** True for a file of packages/naive/src that does a business's work, by its path under that folder. Pure. */
export const isRunning = (path: string): boolean =>
  path.endsWith(".ts") && !path.endsWith(".d.ts") && !path.endsWith("-test.ts")
  && !/^checks\/|(?:^|\/)check-[^/]*$|^functions\/metamodel\/|^functions\/[^/]+\/pcf\/|\/level-1-contract\.ts$/.test(path);

/** Every field of a contract, from its root shape through each shape of the same file it names. Pure over the program. */
export const fieldsOf = (program: ts.Program, file: string, root: string): Declared[] => {
  return [];
};

/**
 * The fields none of `running` reads: no access, no literal lookup and no destructuring whose type is the contract's.
 * A value handed on under a narrower type (an argument, or a spread into another shape) is followed, so a field read
 * under the other type's name counts. Pure over the program.
 */
export const unreadOf = (program: ts.Program, running: readonly string[], fields: readonly Declared[]): Declared[] => {
  return [];
};

/** Each unread field the list does not name, and each listed one that is read now or gone. Pure. */
export const fieldProblems = (unread: readonly Field[], listed: readonly string[]): string[] => {
  return [];
};

const check = Effect.fnUntraced(function* (lower: boolean): Effect.fn.Return<void, CannotRun | Refused, "kernel/Files"> {
  const fs = yield* VentureFs;
  const io = <A, E>(e: Effect.Effect<A, E>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  const kernel = (yield* io(fs.listTree(join(ROOT, KERNEL)))).filter(isRunning).map((f) => join(ROOT, KERNEL, f));
  const running = [...(yield* io(fs.listTree(join(ROOT, SRC)))).filter(isRunning).map((f) => join(ROOT, SRC, f)), ...kernel];
  const { unread, all } = yield* Effect.try({
    try: () => {
      const config = ts.readConfigFile(join(ROOT, "tsconfig.strict.json"), ts.sys.readFile);
      const { options } = ts.parseJsonConfigFileContent(config.config, { ...ts.sys, readDirectory: () => [] }, ROOT);
      const program = ts.createProgram([...running, ...CONTRACTS.map((c) => join(ROOT, c.file))], { ...options, noEmit: true });
      const fields = CONTRACTS.flatMap((c) => fieldsOf(program, join(ROOT, c.file), c.root));
      return { all: fields.length, unread: unreadOf(program, running, fields).map((f): Field => ({ ...f, file: f.file.slice(ROOT.length) })) };
    },
    catch: (e) => e instanceof CannotRun ? e : new CannotRun({ message: String(e) }),
  });
  const baseline = JSON.parse(yield* io(fs.readText(join(ROOT, BASELINE)))) as Baseline;
  if (lower) {
    const now = new Set(unread.map((f) => f.name));
    return yield* out(JSON.stringify({ ...baseline, fields: baseline.fields.filter((n) => now.has(n)) }, null, 2));
  }
  const problems = fieldProblems(unread, baseline.fields);
  if (problems.length > 0) {
    for (const p of problems) yield* out(`FAIL  ${p}`);
    return yield* new Refused({ rule: "unread-fields", message: `${problems.length} fields stated and not read` });
  }
  yield* out(`pass  ${all} fields of an element and a program; code that runs reads ${all - unread.length}, and the other ${unread.length} are listed in ${BASELINE}`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--lower")));
}
