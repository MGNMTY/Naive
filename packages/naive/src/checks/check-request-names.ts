// A request is named after the record wanted and what it is about, and never after the activity that asks (EE-609). One
// function makes the name (requestIdFor in packages/naive/src/engine/program/request-id.ts), and this check finds each
// request a function names in any other way. A name a model chooses is one of them.
//
// It reads every file under packages/naive/src/functions but the tests and the element modules, and finds three things:
// a request written out (an object with `id`, `wants` and `from` or `about`) whose id is not a call of requestIdFor, or
// a constant holding one; a task whose model writes requests and that never calls requestIdFor; and a name written by
// hand, to give or to look for, that ends in `--for-` and a kind that is not one of WANT_KINDS, which no request can have.
//
// The names on main when the check started are in request-names.json, by process and by how the name is made. The list
// may only shrink.
//
//   node packages/naive/src/checks/check-request-names.ts           check
//   node packages/naive/src/checks/check-request-names.ts --lower   print the list lowered to today's names, never raised
//
// What it does not see: a request put together from pieces, with its id set in another place than its `wants`, and one a
// plain helper returns under a type. It does not say whether the subject a function picks is the right one.
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import ts from "typescript";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import { WANT_KINDS } from "../engine/program/request-id.ts";
import { FUNCTIONS, lowered, processOf, tally, type Places } from "./check-program-places.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
export const BASELINE = "packages/naive/src/checks/request-names.json";
const MAKER = "requestIdFor", MODULE = "packages/naive/src/engine/program/request-id.ts";
export type Baseline = { readonly says: string; readonly names: Places };
/** One request named another way: where it is, the process it belongs to, and how its name is made. */
export type Found = { readonly file: string; readonly line: number; readonly process: string; readonly place: string };

/** The value of a property of an object, written out or in short. */
const valueOf = (o: ts.ObjectLiteralExpression, name: string): ts.Expression | undefined => {
  const p = o.properties.find((x) => x.name?.getText() === name);
  return p && ts.isPropertyAssignment(p) ? p.initializer : p && ts.isShorthandPropertyAssignment(p) ? p.name : undefined;
};

/** What a name stands for where it is used: the value of the nearest constant of that name, else itself. A parameter hides a constant further out. */
const heldBy = (e: ts.Expression): ts.Expression => {
  if (!ts.isIdentifier(e)) return e;
  for (let at: ts.Node = e.parent; at; at = at.parent) {
    if (ts.isFunctionLike(at) && at.parameters.some((p) => p.name.getText() === e.text)) return e;
    if (!ts.isBlock(at) && !ts.isSourceFile(at)) continue;
    const held = at.statements.flatMap((s) => (ts.isVariableStatement(s) ? [...s.declarationList.declarations] : [])).find((d) => d.name.getText() === e.text)?.initializer;
    if (held) return held;
  }
  return e;
};

/** Whether a file has the one function that names a request, and not one of its own by that name. */
const hasMaker = (source: ts.SourceFile): boolean => source.statements.some((s) => ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier) && /engine\/program\/(?:request-id|import)\.ts$/.test(s.moduleSpecifier.text)
  && s.importClause?.namedBindings !== undefined && ts.isNamedImports(s.importClause.namedBindings) && s.importClause.namedBindings.elements.some((x) => x.name.text === MAKER));
const isMade = (e: ts.Expression): boolean => ts.isCallExpression(e) && ts.isIdentifier(e.expression) && e.expression.text === MAKER;
const callsMaker = (n: ts.Node): boolean => (ts.isExpression(n) && isMade(n)) || (ts.forEachChild(n, callsMaker) ?? false);

/** Whether a task's options say it makes requests: by its act, or by the place it writes. */
const makesRequests = (o: ts.ObjectLiteralExpression): boolean => {
  const act = valueOf(o, "act"), writes = valueOf(o, "writes");
  return (act !== undefined && /^create\(\s*Request\b/.test(heldBy(act).getText())) || (writes !== undefined && /^(?:["'`]operations\/requests["'`]|placeOf\(\s*Request\s*\))$/.test(heldBy(writes).getText()));
};

/** Whether a text written in the code is a request's name that wants something no request can want. What a template works out is not known here, so it is none of the kinds. */
const wantsNoKind = (n: ts.Node): boolean => {
  const kind = ts.isStringLiteralLike(n) || ts.isTemplateExpression(n) ? /^wants-.*--for-(.*)$/s.exec(n.getText().slice(1, -1))?.[1] : undefined;
  return kind !== undefined && !(WANT_KINDS as readonly string[]).includes(kind);
};

/** Every request of one file whose id requestIdFor did not make, and every name of a request nobody can make. Pure. */
export const namesIn = (file: string, text: string): Found[] => {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true), ours = hasMaker(source);
  const found: Found[] = [];
  const add = (n: ts.Node, place: string): void => { found.push({ file, line: source.getLineAndCharacterOfPosition(n.getStart()).line + 1, process: processOf(file), place }); };
  const visit = (n: ts.Node): void => {
    if (wantsNoKind(n)) add(n, n.getText());
    if (ts.isObjectLiteralExpression(n) && valueOf(n, "wants") && (valueOf(n, "from") ?? valueOf(n, "about"))) {
      const id = valueOf(n, "id"), held = id && heldBy(id);
      // An object where the id stands is a specification saying how the id is made, and no request. A name of no kind is found where it is written.
      if (held && !wantsNoKind(held) && !ts.isObjectLiteralExpression(held) && !(ours && isMade(held))) add(n, held.getText().replace(/\s+/g, " "));
    }
    if (ts.isCallExpression(n) && /\bworker\.generate$/.test(n.expression.getText())) {
      const [options] = n.arguments;
      if (options && ts.isObjectLiteralExpression(options) && makesRequests(options) && !(ours && callsMaker(options))) add(n, `${ts.isPropertyAssignment(n.parent) ? n.parent.name.getText().replace(/^["']|["']$/g, "") : "a task"}, named by the model`);
    }
    ts.forEachChild(n, visit);
  };
  visit(source);
  return found;
};

/** Each way of naming used more often than the list allows, and each entry the code has gone below. Pure. */
export const nameProblems = (found: readonly Found[], listed: Places): string[] => {
  const now = tally(found);
  const each = (places: Places) => Object.entries(places).flatMap(([process, ways]) => Object.entries(ways).map(([place, n]) => ({ process, place, n })));
  return [
    ...each(now).flatMap(({ process, place, n }) => {
      const was = listed[process]?.[place] ?? 0, last = found.findLast((f) => f.process === process && f.place === place);
      return n > was && last ? [`${last.file}:${last.line}: ${process} names a request by ${place}${was ? ` (${n} times, ${was} listed)` : ""}; name it after the record wanted and what it is about: ${MAKER}(<record type>, { type, id }) from ${MODULE}`] : [];
    }),
    ...each(listed).flatMap(({ process, place, n: was }) => {
      const n = now[process]?.[place] ?? 0;
      return n < was ? [`${process}: ${place} is listed ${was} times and used ${n}; lower the list: node packages/naive/src/checks/check-request-names.ts --lower prints it`] : [];
    }),
  ];
};

const check = Effect.fnUntraced(function* (lower: boolean): Effect.fn.Return<void, CannotRun | Refused, "kernel/Files"> {
  const fs = yield* VentureFs;
  const io = <A, E>(e: Effect.Effect<A, E>) => e.pipe(Effect.mapError((x) => new CannotRun({ message: String(x) })));
  const names = (yield* io(fs.listTree(join(ROOT, FUNCTIONS)))).filter((n) => n.endsWith(".ts") && !/(?:-test|-for-tests)\.ts$/.test(n) && !/(?:^|\/)element\.ts$/.test(n));
  const found = (yield* Effect.forEach(names, (n) => Effect.map(io(fs.readText(join(ROOT, FUNCTIONS, n))), (text) => (text.includes("wants") || text.includes("worker.generate") ? namesIn(`${FUNCTIONS}/${n}`, text) : [])))).flat();
  const baseline = JSON.parse(yield* io(fs.readText(join(ROOT, BASELINE)))) as Baseline;
  if (lower) return yield* out(JSON.stringify({ ...baseline, names: lowered(tally(found), baseline.names) }, null, 2));
  const problems = nameProblems(found, baseline.names);
  for (const p of problems) yield* out(`FAIL  ${p}`);
  if (problems.length > 0) return yield* new Refused({ rule: "request-names", message: `${problems.length} requests not named after the record wanted` });
  yield* out(`pass  ${names.length} function files read; ${found.length} requests are still named another way, all listed in ${BASELINE}`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(check(process.argv.includes("--lower")));
}
