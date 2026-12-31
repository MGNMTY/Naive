// A field an element or a program states is read by code that runs, or it is prose in the shape of code (Torian,
// 2026-12-21 12:11 UTC: "never let a module claim what no code does"; 2026-12-23 01:26 UTC on the verb, a string no
// code read). This check takes every field of the element (functions/metamodel/element.ts) and of the program
// definition (engine/program/program.ts), through the shapes they name, and finds the code that reads it.
//
// The TypeScript checker decides what a read is: `e.verb.generic` counts only when `e` is an element, so a field of the
// same name on another type is no reader, and a loop over every slot (`e[slot]`) reads none by name. Code that runs is
// packages/naive/src and packages/statechart/src without tests, checks, the metamodel and the element declarations: those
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
import { handOver } from "../../../effect-base/src/run.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const SRC = "packages/naive/src", STATECHART = "packages/statechart/src";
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
  path.endsWith(".ts") && !path.endsWith(".d.ts") && !path.endsWith("-test.ts") && !path.endsWith("-for-tests.ts")
  && !/^checks\/|(?:^|\/)check-[^/]*$|^functions\/metamodel\/|(?:^|\/)element\.ts$|^functions\/[^/]+\/(?:handles|elements)\.ts$|\/level-1-contract\.ts$/.test(path);

/** Every field of a contract, from its root shape through each shape of the same file it names. Pure over the program. */
export const fieldsOf = (program: ts.Program, file: string, root: string): Declared[] => {
  const source = program.getSourceFile(file);
  if (!source) throw new CannotRun({ message: `${file} is not in the program` });
  const shapes = new Map<string, ts.Node>();
  for (const s of source.statements) {
    if (ts.isTypeAliasDeclaration(s) && !shapes.has(s.name.text)) shapes.set(s.name.text, s.type);
    if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) {
      // A function that builds a shape (Slot) is not a shape, and a schema wins over the type of its own name.
      if (ts.isIdentifier(d.name) && d.initializer && !ts.isArrowFunction(d.initializer)) shapes.set(d.name.text, d.initializer);
    }
  }
  if (!shapes.has(root)) throw new CannotRun({ message: `${file} holds no shape ${root}` });
  const found = new Map<string, ts.Node[]>(), seen = new Set<string>();
  const enter = (shape: string): void => {
    const node = shapes.get(shape);
    if (!node || seen.has(shape)) return;
    seen.add(shape);
    // `Acting & { ... }`: the literal beside `&` states this shape's own fields.
    for (const part of ts.isIntersectionTypeNode(node) ? node.types : [node]) walk(part, shape);
  };
  const field = (n: ts.PropertyAssignment | ts.PropertySignature, path: string, value: ts.Node | undefined): void => {
    const name = `${path}.${n.name.getText(source)}`;
    found.set(name, [...(found.get(name) ?? []), n]);
    if (value) walk(value, name);
  };
  const walk = (n: ts.Node, path: string): void => {
    if (ts.isFunctionTypeNode(n) || ts.isArrowFunction(n)) return;
    // Schema.declare names an imported type with its own module, and a literal beside `&` inside a field narrows one: neither states a field here.
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "declare") return;
    if (ts.isIntersectionTypeNode(n)) return n.types.forEach((t) => { if (!ts.isTypeLiteralNode(t)) walk(t, path); });
    if (ts.isPropertyAssignment(n)) return field(n, path, n.initializer);
    if (ts.isPropertySignature(n)) return field(n, path, n.type);
    if (ts.isIdentifier(n)) return enter(n.text);
    if (ts.isPropertyAccessExpression(n)) return walk(n.expression, path);
    ts.forEachChild(n, (c) => walk(c, path));
  };
  enter(root);
  return [...found].map(([name, nodes]) => ({ name, nodes, file, line: source.getLineAndCharacterOfPosition(nodes[0]!.getStart(source)).line + 1 }));
};

/**
 * The fields none of `running` reads: no access, no literal lookup and no destructuring whose type is the contract's.
 * A value handed on under a narrower type (an argument, or a spread into another shape) is followed, so a field read
 * under the other type's name counts. Pure over the program.
 */
export const unreadOf = (program: ts.Program, running: readonly string[], fields: readonly Declared[]): Declared[] => {
  const checker = program.getTypeChecker(), read = new Set<ts.Node>(), handed: { readonly from: ts.Type; readonly to: ts.Type }[] = [];
  const nodesOf = (s: ts.Symbol | undefined): readonly ts.Node[] => s?.declarations ?? [];
  const mark = (s: ts.Symbol | undefined): void => { for (const d of nodesOf(s)) read.add(d); };
  const hand = (value: ts.Expression, to: ts.Type | undefined): void => {
    const from = checker.getTypeAtLocation(value);
    if (to && from !== to && from.flags & (ts.TypeFlags.Object | ts.TypeFlags.UnionOrIntersection)) handed.push({ from, to });
  };
  const visit = (n: ts.Node): void => {
    if (ts.isPropertyAccessExpression(n)) mark(checker.getSymbolAtLocation(n.name));
    else if (ts.isElementAccessExpression(n) && ts.isStringLiteralLike(n.argumentExpression)) mark(checker.getTypeAtLocation(n.expression).getProperty(n.argumentExpression.text));
    else if (ts.isBindingElement(n) && ts.isObjectBindingPattern(n.parent)) {
      const name = n.propertyName ?? n.name;
      if (ts.isIdentifier(name) && !n.dotDotDotToken) mark(checker.getTypeAtLocation(n.parent).getProperty(name.text));
    } else if (ts.isCallExpression(n)) for (const a of n.arguments) hand(a, checker.getContextualType(a));
    else if (ts.isSpreadAssignment(n)) hand(n.expression, checker.getContextualType(n.parent));
    ts.forEachChild(n, visit);
  };
  for (const f of running) { const s = program.getSourceFile(f); if (s) visit(s); }
  const partsOf = (t: ts.Type): readonly ts.Type[] => t.isUnion() ? t.types : [t];
  const standsFor = (nodes: readonly ts.Node[]): ReadonlySet<ts.Node> => {
    const all = new Set(nodes);
    for (let grew = true; grew;) {
      grew = false;
      for (const h of handed) for (const from of partsOf(h.from)) for (const p of from.getProperties()) {
        if (!nodesOf(p).some((d) => all.has(d))) continue;
        for (const to of partsOf(h.to)) for (const d of nodesOf(to.getProperty(p.name))) if (!all.has(d)) { all.add(d); grew = true; }
      }
    }
    return all;
  };
  return fields.filter((f) => !f.nodes.some((n) => read.has(n)) && ![...standsFor(f.nodes)].some((n) => read.has(n)));
};

/** Each unread field the list does not name, and each listed one that is read now or gone. Pure. */
export const fieldProblems = (unread: readonly Field[], listed: readonly string[]): string[] => {
  const now = new Set(unread.map((f) => f.name)), was = new Set(listed);
  return [
    ...unread.filter((f) => !was.has(f.name)).map((f) => `${f.file}:${f.line}: ${f.name} is stated and no code that runs reads it; read it where the engine does the work (packages/naive/src/engine/program/run.ts runs a program), or take the field out of the shape`),
    ...listed.filter((n) => !now.has(n)).map((n) => `${n} is listed in ${BASELINE} and code reads it now, or it is gone; take it off the list: node packages/naive/src/checks/check-unread-fields.ts --lower prints it`),
  ];
};

const check = Effect.fnUntraced(function* (lower: boolean): Effect.fn.Return<void, CannotRun | Refused, "kernel/Files"> {
  const fs = yield* VentureFs;
  const io = <A, E>(e: Effect.Effect<A, E>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  const stateRules = (yield* io(fs.listTree(join(ROOT, STATECHART)))).filter(isRunning).map((f) => join(ROOT, STATECHART, f));
  const running = [...(yield* io(fs.listTree(join(ROOT, SRC)))).filter(isRunning).map((f) => join(ROOT, SRC, f)), ...stateRules];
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
  if (handOver(problems, `${all} fields of an element and a program`)) return;
  if (problems.length > 0) {
    for (const p of problems) yield* out(`FAIL  ${p}`);
    return yield* new Refused({ rule: "unread-fields", message: `${problems.length} fields stated and not read` });
  }
  yield* out(`pass  ${all} fields of an element and a program; code that runs reads ${all - unread.length}, and the other ${unread.length} are listed in ${BASELINE}`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--lower")));
}
