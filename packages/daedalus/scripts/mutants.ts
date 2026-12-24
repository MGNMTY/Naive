// The ways one source file can be broken, one change at a time: what `break-kernel.ts` tries. A mutant is one edit of the
// text, so what runs is the file as written but for that edit. Pure: it reads text and gives edits.
//
// The operators, each a rule taken out or turned round:
//
//   negate       `if (c)` asks `!(c)`, and `!x` asks `x`
//   never        an `if` with no `else` is gone, with the refusal, the early return or the write inside it
//   then, else   a `c ? a : b` is always `a`, or always `b`. Each finds more than its condition negated would
//   swap         `&&` for `||`, `<` for `<=`, `===` for `!==`, `.some` for `.every`, and each the other way
//   drop         one operand of a chain of `&&` or `||`, one item of an array, one `.filter`, one call or `yield*` that
//                stands alone as a statement
//   empty        one part of a string key. A template with a space in its own text is a sentence for a person and is left
//                alone: no program reads it
//
// What none of them does: change a constant, a type, or an assignment.

import ts from "typescript";

export interface Mutant {
  /** Names the mutant by where it is and what it takes out, never by its line, so it is the same one after an edit elsewhere. */
  readonly id: string;
  readonly file: string;
  readonly line: number;
  /** Where a run must arrive for the edit to matter. A run that never gets here cannot tell the mutant from the file. */
  readonly reach: number;
  readonly start: number;
  readonly end: number;
  readonly text: string;
}

const OPPOSITE: ReadonlyMap<ts.SyntaxKind, string> = new Map([
  [ts.SyntaxKind.AmpersandAmpersandToken, "||"], [ts.SyntaxKind.BarBarToken, "&&"],
  [ts.SyntaxKind.LessThanToken, "<="], [ts.SyntaxKind.LessThanEqualsToken, "<"],
  [ts.SyntaxKind.GreaterThanToken, ">="], [ts.SyntaxKind.GreaterThanEqualsToken, ">"],
  [ts.SyntaxKind.EqualsEqualsEqualsToken, "!=="], [ts.SyntaxKind.ExclamationEqualsEqualsToken, "==="],
]);
const EQUALITY = new Set([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken]);
const LOGICAL = new Set([ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken]);

const bare = (e: ts.Expression): ts.Expression => (ts.isParenthesizedExpression(e) ? bare(e.expression) : e);
const short = (text: string): string => { const one = text.replace(/\s+/g, " "); return one.length > 90 ? `${one.slice(0, 60)}...${one.slice(-27)}` : one; };

/** The names a node sits under, outermost first: `admit.once`. */
const under = (node: ts.Node): string => {
  const names: string[] = [];
  for (let n: ts.Node | undefined = node.parent; n; n = n.parent)
    if ((ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n) || ts.isMethodDeclaration(n) || ts.isPropertyAssignment(n)) && n.name && !ts.isObjectBindingPattern(n.name) && !ts.isArrayBindingPattern(n.name)) names.unshift(n.name.getText());
  return names.join(".");
};

/** The operands of a chain of one operator, left to right. */
const chain = (e: ts.BinaryExpression): ts.Expression[] => {
  const left = e.left;
  return [...(ts.isBinaryExpression(left) && left.operatorToken.kind === e.operatorToken.kind ? chain(left) : [left]), e.right];
};

/** Every mutant of one file, in the order of its text. */
export const mutantsOf = (file: string, text: string): readonly Mutant[] => {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.ESNext, true), found: (Mutant & { readonly key: string })[] = [];
  const add = (node: ts.Node, op: string, says: string, start: number, end: number, to: string, reach = start) => {
    if (text.slice(start, end) === to || found.some((m) => m.start === start && m.end === end && m.text === to)) return;
    const key = [file, under(node), op, short(says)].join(" | ");
    found.push({ key, id: "", file, line: source.getLineAndCharacterOfPosition(start).line + 1, reach, start, end, text: to });
  };
  /** Takes one of several things parted by commas or operators out, with what parts it from the next. */
  const without = (node: ts.Node, items: readonly ts.Node[], i: number) => {
    const item = items[i]!, next = items[i + 1], before = items[i - 1];
    const [start, end] = next ? [item.getStart(), next.getStart()] : [before ? before.getEnd() : item.getStart(), item.getEnd()];
    add(node, "drop", item.getText(), start, end, "");
  };
  const visit = (n: ts.Node): void => {
    if (ts.isTypeNode(n) || ts.isImportDeclaration(n) || ts.isInterfaceDeclaration(n)) return;
    if (ts.isIfStatement(n)) {
      const c = bare(n.expression), start = n.expression.getStart(), end = n.expression.getEnd();
      const turned = (ts.isBinaryExpression(c) && EQUALITY.has(c.operatorToken.kind)) || (ts.isPrefixUnaryExpression(c) && c.operator === ts.SyntaxKind.ExclamationToken);
      if (!turned) add(n, "negate", c.getText(), start, end, `!(${c.getText()})`);
      if (!n.elseStatement) add(n, "never", n.getText(), n.getStart(), n.getEnd(), ";");
    }
    if (ts.isPrefixUnaryExpression(n) && n.operator === ts.SyntaxKind.ExclamationToken) add(n, "negate", n.getText(), n.getStart(), n.operand.getStart(), "");
    if (ts.isConditionalExpression(n)) {
      add(n, "then", n.getText(), n.getStart(), n.getEnd(), `(${n.whenTrue.getText()})`);
      add(n, "else", n.getText(), n.getStart(), n.getEnd(), `(${n.whenFalse.getText()})`);
    }
    if (ts.isBinaryExpression(n)) {
      const to = OPPOSITE.get(n.operatorToken.kind);
      if (to) add(n, "swap", n.getText(), n.operatorToken.getStart(), n.operatorToken.getEnd(), to, n.getStart());
      const over = ts.isBinaryExpression(n.parent) && n.parent.operatorToken.kind === n.operatorToken.kind && n.parent.left === n;
      if (LOGICAL.has(n.operatorToken.kind) && !over) { const all = chain(n); for (const i of all.keys()) without(n, all, i); }
    }
    if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)) {
      const { name, expression: on } = n.expression, arg = n.arguments[0];
      if (name.text === "some" || name.text === "every") add(n, "swap", n.getText(), name.getStart(), name.getEnd(), name.text === "some" ? "every" : "some");
      if (name.text === "filter") add(n, "drop", `.filter(${n.arguments.map((a) => a.getText()).join(", ")})`, on.getEnd(), n.getEnd(), "");
      if (name.text === "join" && arg && ts.isStringLiteral(arg) && arg.text !== "") add(n, "empty", n.getText(), arg.getStart(), arg.getEnd(), `""`);
    }
    if (ts.isArrayLiteralExpression(n) && !(ts.isBinaryExpression(n.parent) && n.parent.left === n)) for (const i of n.elements.keys()) without(n, n.elements, i);
    if (ts.isExpressionStatement(n)) {
      const e = bare(n.expression);
      if (ts.isYieldExpression(e) || ts.isCallExpression(e) || ts.isAwaitExpression(e)) add(n, "drop", n.getText(), n.getStart(), n.getEnd(), ";");
    }
    if (ts.isTemplateExpression(n)) {
      const parts = [n.head, ...n.templateSpans.map((s) => s.literal)];
      if (!parts.some((p) => /\s/.test(p.text))) {
        for (const p of parts) if (p.text !== "") add(n, "empty", `"${p.text}" in ${n.getText()}`, p.getStart() + 1, p.getEnd() - (p.kind === ts.SyntaxKind.TemplateTail ? 1 : 2), "");
        for (const s of n.templateSpans) add(n, "empty", `${s.expression.getText()} in ${n.getText()}`, s.expression.getStart(), s.expression.getEnd(), `""`);
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(source);
  const seen = new Map<string, number>();
  return found.map(({ key, ...m }) => { const nth = (seen.get(key) ?? 0) + 1; seen.set(key, nth); return { ...m, id: nth === 1 ? key : `${key} | ${nth}` }; });
};

/** The text of a file with one mutant in it. */
export const mutated = (text: string, m: Mutant): string => text.slice(0, m.start) + m.text + text.slice(m.end);

/** Whether a text can be read as TypeScript at all. A mutant that cannot is a fault of this file, not a rule that is held. */
export const parses = (file: string, text: string): boolean =>
  (ts.transpileModule(text, { fileName: file, reportDiagnostics: true, compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext } }).diagnostics ?? []).length === 0;

/** What tsc says of one file with other text in it, asked of one program kept between questions. */
export const typeProblems = (root: string, files: readonly string[]): ((file: string, text: string | null) => readonly string[]) => {
  const now = new Map<string, { version: number; text: string | null }>();
  const config = ts.parseJsonConfigFileContent(ts.readConfigFile(`${root}/tsconfig.strict.json`, ts.sys.readFile).config, ts.sys, root).options;
  const service = ts.createLanguageService({
    getScriptFileNames: () => files.map((f) => `${root}/${f}`),
    getScriptVersion: (f) => String(now.get(f)?.version ?? 0),
    getScriptSnapshot: (f) => { const t = now.get(f)?.text ?? ts.sys.readFile(f); return t === undefined ? undefined : ts.ScriptSnapshot.fromString(t); },
    getCurrentDirectory: () => root, getCompilationSettings: () => config, getDefaultLibFileName: ts.getDefaultLibFilePath,
    fileExists: ts.sys.fileExists, readFile: ts.sys.readFile, readDirectory: ts.sys.readDirectory, directoryExists: ts.sys.directoryExists, getDirectories: ts.sys.getDirectories,
  });
  return (file, text) => {
    const at = `${root}/${file}`, set = (t: string | null) => now.set(at, { version: (now.get(at)?.version ?? 0) + 1, text: t });
    set(text);
    const said = service.getSemanticDiagnostics(at).map((d) => ts.flattenDiagnosticMessageText(d.messageText, " "));
    set(null);
    return said;
  };
};
