// Diff coverage: which functions a change adds or edits, and which of them a test ran (EE-787).
//
// What ran is read from Node's own coverage: a process started with NODE_V8_COVERAGE=<folder> leaves one report there, and
// so does each process it starts. Loading a file runs no function of it. A call to a function runs it, whatever the test
// then asserts: a test that asserts nothing passes here, and the reader of the change judges that.
//
// A changed line belongs to the innermost function around it. A line outside every function belongs to the function that
// begins on it, or to none: a constant, a type and an import owe no test here.
//
// Code that is only taken out leaves no line behind. It leaves a cut, and the cut belongs to the innermost function that
// begins before it and ends after it. A function taken out whole leaves a cut inside no function of its own.
import { fileURLToPath } from "node:url";
import { Effect, Schema } from "effect";
import ts from "typescript";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";

/** One function of one file. Places count from the start of the file, as the compiler and V8 both count them. */
export interface Fn { readonly file: string; readonly name: string; readonly line: number; readonly from: number; readonly body: number; readonly to: number }
/** One function V8 saw run. */
export interface Ran { readonly file: string; readonly from: number; readonly to: number }

const CODE = /^(packages|scripts)\/.+\.(ts|mjs|js)$/;
const NOT_THE_CODE = /-(test|for-tests|for-uses)\.\w+$|\.(use|design|config)\.\w+$|\.d\.ts$|\/(tests?|fixtures|corpus|template)\//;
/** Whether a file's functions owe a test: our own code, less tests and what only a test or a use loads. Pure. */
export const owes = (file: string): boolean => CODE.test(file) && !NOT_THE_CODE.test(file);

/** The lines each file gained or had rewritten, from `git diff -U0`. Pure. */
export function changedLines(diff: string): Map<string, readonly number[]> {
  const out = new Map<string, number[]>();
  let own: number[] = [], header = false;
  for (const l of diff.split("\n")) {
    if (l.startsWith("diff --git ")) header = true;
    else if (header && l.startsWith("+++ ")) { own = []; if (l.startsWith("+++ b/")) out.set(l.slice(6).replace(/\t$/, ""), own); }
    else {
      const hunk = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/.exec(l);
      if (hunk === null) continue;
      header = false;
      for (let i = 0, from = Number(hunk[1]); i < Number(hunk[2] ?? 1); i++) own.push(from + i);
    }
  }
  return out;
}

/** Where code went and none came: the last line before the place and the first line after it, as the file stands now. */
export interface Cut { readonly before: number; readonly after: number }

const NO_CODE = /^\s*(\/\/|\/?\*|$)/;

/** The places of each file where code was taken out and nothing but comments put there, from `git diff -U0`. Pure. */
export function cutsIn(diff: string): Map<string, readonly Cut[]> {
  const out = new Map<string, Cut[]>();
  for (const part of diff.split(/^diff --git /m).slice(1)) {
    const [head = "", ...hunks] = part.split(/^(?=@@ -)/m);
    const file = /^\+\+\+ b\/([^\t\n]+)/m.exec(head)?.[1];
    if (file === undefined) continue;
    out.set(file, hunks.flatMap((hunk) => {
      const [at = "", ...said] = hunk.split("\n");
      const place = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/.exec(at);
      const code = (sign: string) => said.some((l) => l.startsWith(sign) && !NO_CODE.test(l.slice(1)));
      if (place === null || !code("-") || code("+")) return [];
      const from = Number(place[1]), count = Number(place[2] ?? 1);
      return [count === 0 ? { before: from, after: from + 1 } : { before: from - 1, after: from + count }];
    }));
  }
  return out;
}

const nameOf = (n: ts.SignatureDeclaration): string => {
  const named = n.name ?? (ts.isVariableDeclaration(n.parent) || ts.isPropertyAssignment(n.parent) ? n.parent.name : undefined);
  if (named !== undefined) return named.getText();
  if (ts.isConstructorDeclaration(n)) return `the constructor of ${n.parent.name?.text ?? "a class"}`;
  // `const f = Effect.fn("f")(function* () {})`: the function is an argument, and the constant is what a reader looks for.
  let up: ts.Node = n.parent;
  while (ts.isCallExpression(up) || ts.isParenthesizedExpression(up) || ts.isPropertyAccessExpression(up)) up = up.parent;
  return ts.isVariableDeclaration(up) ? up.name.getText() : "a function with no name";
};

/** The functions the changed lines and the cuts of one file belong to, in the file's order. Pure. */
export function changedFunctions(file: string, text: string, lines: readonly number[], cuts: readonly Cut[] = []): Fn[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const all: (Fn & { readonly top: boolean })[] = [];
  const visit = (n: ts.Node, top: boolean): void => {
    const body = ts.isFunctionLike(n) && "body" in n ? n.body : undefined;
    if (body !== undefined) {
      const from = n.getStart(), at = ts.isFunctionLike(n) ? nameOf(n) : "";
      all.push({ file, name: at, line: source.getLineAndCharacterOfPosition(from).line + 1, from, body: body.getStart(), to: n.end, top });
    }
    ts.forEachChild(n, (c) => visit(c, top && body === undefined));
  };
  visit(source, true);
  const starts = source.getLineStarts(), owed = new Set<Fn>();
  const innermost = (around: (f: Fn) => boolean) => all.filter(around).toSorted((a, b) => (a.to - a.from) - (b.to - b.from))[0];
  for (const line of lines) {
    const start = starts[line - 1], end = starts[line] ?? text.length;
    if (start === undefined) continue;
    const said = text.slice(start, end), at = start + said.search(/\S/);
    if (NO_CODE.test(said)) continue;
    const around = innermost((f) => f.from <= at && at < f.to);
    if (around !== undefined) owed.add(around);
    else for (const f of all) if (f.top && f.from >= start && f.from < end) owed.add(f);
  }
  for (const { before, after } of cuts) {
    // The end of the last line before it, and the start of the first line after it.
    const left = starts[before] ?? text.length, right = starts[after - 1] ?? text.length;
    const around = innermost((f) => f.from < left && right < f.to);
    if (before > 0 && around !== undefined) owed.add(around);
  }
  return [...owed].toSorted((a, b) => a.from - b.from).map(({ file: f, name, line, from, body, to }) => ({ file: f, name, line, from, body, to }));
}

/** Whether one of these runs ran the function. V8 names a function by where it ends and by a place before its body. Pure. */
export const ranBy = (f: Fn, ran: readonly Ran[]): boolean => ran.some((r) => r.file === f.file && r.to === f.to && r.from >= f.from && r.from < f.body);

const Report = Schema.fromJsonString(Schema.Struct({ result: Schema.Array(Schema.Struct({
  url: Schema.String,
  functions: Schema.Array(Schema.Struct({ ranges: Schema.Array(Schema.Struct({ startOffset: Schema.Number, endOffset: Schema.Number, count: Schema.Number })) })),
})) }));

/** The functions of `files` that ran, from every report in a folder. `tree` is the checkout the processes ran in. */
export const readRan = Effect.fn("diffCoverage.readRan")(function* (folder: string, tree: string, files: ReadonlySet<string>) {
  const fs = yield* Files, out = new Map<string, Ran>();
  const cannot = (what: string) => (e: unknown) => new CannotRun({ message: `coverage: ${what}: ${e instanceof Error ? e.message : String(e)}`, cause: e });
  for (const name of (yield* fs.isDirectory(folder)) ? yield* fs.list(folder).pipe(Effect.mapError(cannot(folder))) : []) {
    // A process that was killed leaves half a report. It says nothing, so what only it ran counts as not run.
    const report = yield* fs.readText(`${folder}/${name}`).pipe(Effect.mapError(cannot(name)), Effect.flatMap(Schema.decodeUnknownEffect(Report)), Effect.option);
    if (report._tag === "None") continue;
    for (const { url, functions } of report.value.result) {
      if (!/^file:/.test(url)) continue;
      const path = fileURLToPath(url.replace(/[?#].*$/, ""));
      const file = path.startsWith(`${tree}/`) ? path.slice(tree.length + 1) : "";
      if (!files.has(file)) continue;
      for (const f of functions) {
        const r = f.ranges[0];
        if (r !== undefined && r.count > 0) out.set(`${file}:${r.startOffset}:${r.endOffset}`, { file, from: r.startOffset, to: r.endOffset });
      }
    }
  }
  return [...out.values()];
});
