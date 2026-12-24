// Breaks each rule of check-unread-fields.ts on small programs built in memory, and holds the shipped list to its promise.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { BASELINE, fieldProblems, fieldsOf, isRunning, unreadOf, type Field } from "./check-unread-fields.ts";

const results: [string, boolean][] = [];
const test = (name: string, fn: () => void) => { try { fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); } };

/** A TypeScript program over files held in memory, with just enough of Schema for the shapes. */
const SCHEMA = `export declare const Schema: { String: { Type: string }, Struct<const F extends Record<string, { Type: unknown }>>(_f: F): { Type: { readonly [K in keyof F]: F[K]["Type"] } }, Array<S extends { Type: unknown }>(_s: S): { Type: readonly S["Type"][] } };\n`;
const programOf = (files: Readonly<Record<string, string>>): ts.Program => {
  const all: Record<string, string> = { "/schema.ts": SCHEMA, ...files };
  const options: ts.CompilerOptions = { strict: true, noLib: true, allowImportingTsExtensions: true, noEmit: true, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.Latest };
  const host: ts.CompilerHost = {
    fileExists: (f) => f in all, readFile: (f) => all[f], getSourceFile: (f, t) => all[f] === undefined ? undefined : ts.createSourceFile(f, all[f], t, true),
    getDefaultLibFileName: () => "/lib.d.ts", writeFile: () => {}, getCurrentDirectory: () => "/", getCanonicalFileName: (f) => f, useCaseSensitiveFileNames: () => true, getNewLine: () => "\n",
  };
  return ts.createProgram(Object.keys(all), options, host);
};
const ELEMENT = `import { Schema } from "./schema.ts";
const Slot = <S extends { Type: unknown }>(s: S) => s;
export const Arrow = Schema.Struct({ to: Schema.String });
export const Element = Schema.Struct({
  id: Schema.String,
  verb: Schema.Struct({ generic: Slot(Schema.String), content: Slot(Schema.String) }),
  arrows: Schema.Array(Arrow),
});
export type Element = typeof Element.Type;
`;
const unread = (code: string, contract = ELEMENT, root = "Element"): string[] => {
  const program = programOf({ "/element.ts": contract, "/engine.ts": code });
  return unreadOf(program, ["/engine.ts"], fieldsOf(program, "/element.ts", root)).map((f) => f.name);
};
const READS_ID = `import type { Element } from "./element.ts"; export const f = (e: Element) => e.id;`;

test("the incident (corrected 12-23 01:26 UTC): an element states a verb and no code that runs reads it", () => {
  const program = programOf({ "/element.ts": ELEMENT, "/engine.ts": READS_ID });
  const found = unreadOf(program, ["/engine.ts"], fieldsOf(program, "/element.ts", "Element"));
  assert.deepEqual(found.map((f) => f.name), ["Element.verb", "Element.verb.generic", "Element.verb.content", "Element.arrows", "Arrow.to"]);
  const problems = fieldProblems(found, []);
  assert.match(problems[1] ?? "", /element\.ts:6: Element\.verb\.generic is stated and no code that runs reads it/);
});
test("a field the engine reads is not reported, by access or by destructuring", () => {
  assert.deepEqual(unread(`${READS_ID} export const g = (e: Element) => e.verb.generic; export const h = ({ arrows }: Element) => arrows;`), ["Element.verb.content", "Arrow.to"]);
});
test("a field of the same name on another type is no reader: the type decides, not the word", () => {
  assert.ok(unread(`${READS_ID} type Link = { verb: { generic: string } }; export const g = (l: Link) => l.verb.generic;`).includes("Element.verb.generic"));
});
test("a loop over every slot reads none of them by name", () => {
  assert.ok(unread(`${READS_ID} export const all = (e: Element, k: "arrows") => e[k];`).includes("Element.arrows"));
});
test("a shape written as a type is read the same way, through the shapes it names, and not into a function's arguments", () => {
  const contract = `type Facts = { readonly today: string };\nexport type Person = { readonly asks: string; readonly deadline?: string; readonly only?: (_f: Facts) => boolean };\nexport type Def = { readonly task: Person };\n`;
  assert.deepEqual(unread(`import type { Def } from "./element.ts"; export const f = (d: Def) => d.task.asks;`, contract, "Def"), ["Person.deadline", "Person.only"]);
  assert.deepEqual(fieldsOf(programOf({ "/element.ts": contract }), "/element.ts", "Def").map((f) => f.name), ["Def.task", "Person.asks", "Person.deadline", "Person.only"]);
});
test("a shape written as another shape `&` its own fields states its own fields too", () => {
  const contract = `type Acting = { readonly right?: string };\nexport type Person = Acting & { readonly asks: string; readonly deadline?: string };\nexport type Def = { readonly task: Person };`;
  assert.deepEqual(unread(`import type { Def } from "./element.ts"; export const f = (d: Def) => d.task.asks;`, contract, "Def"), ["Acting.right", "Person.deadline"]);
});
test("a member two shapes of a union share is read for both", () => {
  const contract = `type A = { readonly kind: "a"; readonly reads: string };\ntype B = { readonly kind: "b"; readonly reads: string };\nexport type Def = { readonly t: A | B };\n`;
  assert.deepEqual(unread(`import type { Def } from "./element.ts"; export const f = (d: Def) => [d.t.kind, d.t.reads];`, contract, "Def"), []);
});
test("a field handed on under a narrower type is read there: an argument, and a spread into another shape", () => {
  assert.ok(!unread(`import type { Element } from "./element.ts"; const run = (e: { readonly id: string }) => e.id; export const f = (e: Element) => run(e);`).includes("Element.id"));
  assert.ok(!unread(`import type { Element } from "./element.ts"; type Fact = { readonly id: string; readonly n: number }; const fact = (e: Element): Fact => ({ ...e, n: 1 }); export const f = (e: Element) => fact(e).id;`).includes("Element.id"));
});
test("a value handed on and read nowhere is still unread", () => {
  assert.ok(unread(`import type { Element } from "./element.ts"; const run = (_e: { readonly id: string }) => 1; export const f = (e: Element) => run(e);`).includes("Element.id"));
});
test("tests, checks, the metamodel, the element declarations and the importers do not count as code that runs", () => {
  for (const f of ["engine/run-test.ts", "checks/test.ts", "checks/check-pcf-elements.ts", "records/check-private.ts", "functions/metamodel/prose.ts", "functions/strategy/1.1-define/element.ts", "functions/strategy/level-1-contract.ts", "records/types/records.d.ts"]) assert.equal(isRunning(f), false, f);
  for (const f of ["engine/program/run.ts", "router/router.ts", "functions/customer-service/6.2-plan/6.2.2-manage/6.2.2.2-analyze/case-triage.ts"]) assert.equal(isRunning(f), true, f);
});
const field = (name: string): Field => ({ name, file: "element.ts", line: 1 });
test("a listed field passes, and one more fails even when another left the list", () => {
  assert.deepEqual(fieldProblems([field("Element.arrows")], ["Element.arrows"]), []);
  const p = fieldProblems([field("Element.verb")], ["Element.arrows"]);
  assert.equal(p.length, 2);
  assert.match(p[1] ?? "", /Element\.arrows is listed/);
});
test("a root the contract does not hold stops the check, so a rename never reads as a pass", () => {
  assert.throws(() => fieldsOf(programOf({ "/element.ts": ELEMENT }), "/element.ts", "Gone"), /no shape Gone/);
});
test("the shipped list says it only shrinks", () => {
  const b = JSON.parse(readFileSync(new URL(`../../../../${BASELINE}`, import.meta.url), "utf8")) as { says: string };
  assert.match(b.says, /may only shrink/);
});

for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (results.some(([, ok]) => !ok)) process.exit(1);
