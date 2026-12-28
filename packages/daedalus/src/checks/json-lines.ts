// Where a field of a JSON file is: its line, that line's own text, and the lines around it.
// Pure. It reads the text with the TypeScript compiler's JSON reader, which keeps every node's position.
import ts from "typescript";

/** A place in a file, in the words SARIF uses for a region (3.30), its snippet (3.30.13) and its context region (3.29.5). */
export interface Place {
  readonly line: number;
  readonly snippet: string;
  /** The line with one line before and after, where the file has them. Absent when that would be the line alone. */
  readonly context?: { readonly startLine: number; readonly endLine: number; readonly snippet: string };
}

const child = (node: ts.Expression, key: string): ts.PropertyAssignment | undefined => {
  if (!ts.isObjectLiteralExpression(node)) return undefined;
  return node.properties.find((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && (ts.isStringLiteral(p.name) || ts.isIdentifier(p.name)) && p.name.text === key);
};

/** The first string value under `node`, in file order, whose text is `value`. A field's name is not a value. */
const holding = (node: ts.Node, value: string): ts.Node | undefined => {
  if (ts.isStringLiteral(node)) return node.text === value ? node : undefined;
  if (ts.isPropertyAssignment(node)) return holding(node.initializer, value);
  return ts.forEachChild(node, (n) => holding(n, value));
};

/**
 * The place of the field at `path` in JSON `text`, or of the string `value` inside that field when one is given.
 * A field that is not there falls back to the nearest field above it that is; a value that is not there, to its field.
 * Undefined when the text is not a JSON object or nothing of the path is there. A line is never made up.
 */
export function placeInJson(text: string, path: readonly string[], value?: string): Place | undefined {
  const file = ts.parseJsonText("file.json", text);
  const root = file.statements[0]?.expression;
  if (root === undefined || !ts.isObjectLiteralExpression(root)) return undefined;
  let at: ts.PropertyAssignment | undefined;
  let reached = 0;
  let here: ts.Expression = root;
  for (const key of path) {
    const next = child(here, key);
    if (next === undefined) break;
    at = next;
    here = next.initializer;
    reached += 1;
  }
  if (at === undefined) return undefined;
  const whole: ts.Node = reached === path.length && value !== undefined ? (holding(at.initializer, value) ?? at) : at;
  const lines = text.split("\n");
  const index = file.getLineAndCharacterOfPosition(whole.getStart(file)).line;
  const from = Math.max(0, index - 1);
  const to = Math.min(lines.length - 1, index + 1);
  return {
    line: index + 1,
    snippet: lines[index]!,
    ...(to > from ? { context: { startLine: from + 1, endLine: to + 1, snippet: lines.slice(from, to + 1).join("\n") } } : {}),
  };
}
