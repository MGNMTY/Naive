// Finds the stand-ins a test runs against, from the code and never from what its author says (./shape.ts, `Proof`; EE-556).
//
// A stand-in is a file that plays a service somebody else runs. A file is one when its name ends in `-for-tests`, when it
// makes something called stand-in, fake, stub or mock, or when it puts something else in the place of the HTTP client.
// It follows every file of this repository that a test loads or starts. A stand-in under another name is not found, which
// is why nothing counts as proven on a real service without that service's own receipt.
import { posix } from "node:path";
import ts from "typescript";

const CODE = /\.[mc]?[jt]s$/;
const PLAYS = /^(standIn|stand_in|fake|stub|mock)(?![a-z])/;

const parsed = (file: string, text: string): ts.SourceFile => ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
function every(source: ts.SourceFile, look: (node: ts.Node) => void): void {
  const visit = (node: ts.Node): void => { look(node); ts.forEachChild(node, visit); };
  visit(source);
}

/** The files of this repository a file loads or starts, from its root: every quoted path to code that starts with a dot. Pure. */
export function importsOf(file: string, text: string): readonly string[] {
  const out = new Set<string>();
  every(parsed(file, text), (node) => {
    if (ts.isStringLiteralLike(node) && /^\.{1,2}\//.test(node.text) && CODE.test(node.text)) out.add(posix.join(posix.dirname(file), node.text));
  });
  return [...out];
}

/** Whether the file plays a service. Pure. */
function isStandIn(file: string, text: string): boolean {
  if (/-for-tests\.\w+$/.test(file)) return true;
  // Reading every file as code is slow, and most hold none of these words.
  if (!/stand_?in|fake|stub|mock|HttpClient|fetch/i.test(text)) return false;
  let plays = false;
  every(parsed(file, text), (node) => {
    if ((ts.isVariableDeclaration(node) || ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) && node.name !== undefined && ts.isIdentifier(node.name) && PLAYS.test(node.name.text)) plays = true;
    if (ts.isCallExpression(node) && node.expression.getText() === "Layer.succeed" && node.arguments[0]?.getText() === "HttpClient.HttpClient") plays = true;
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken && node.left.getText() === "globalThis.fetch") plays = true;
  });
  return plays;
}

/** The stand-ins that some files reach, themselves included. `files` holds the text of every file they lead to. Pure. */
export function standInsReached(from: readonly string[], files: ReadonlyMap<string, string>): readonly string[] {
  const seen = new Set<string>(), queue = [...from], out: string[] = [];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    const text = files.get(file);
    if (seen.has(file) || text === undefined) continue;
    seen.add(file);
    if (isStandIn(file, text)) out.push(file);
    queue.push(...importsOf(file, text));
  }
  return out.sort();
}
