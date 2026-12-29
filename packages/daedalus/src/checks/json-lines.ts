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

/** The way to one place in a JSON text: a field's name, or an entry's index in a list. */
export type JsonPath = readonly (string | number)[];

/** The entry of `node` at `key`, and what it holds. A name written twice means its last one, as JSON.parse reads it. */
const child = (node: ts.Expression, key: string | number): { readonly at: ts.Node; readonly holds: ts.Expression } | undefined => {
  if (typeof key === "number") {
    const item = ts.isArrayLiteralExpression(node) ? node.elements[key] : undefined;
    return item && { at: item, holds: item };
  }
  if (!ts.isObjectLiteralExpression(node)) return undefined;
  const field = node.properties.findLast((p): p is ts.PropertyAssignment => ts.isPropertyAssignment(p) && (ts.isStringLiteral(p.name) || ts.isIdentifier(p.name)) && p.name.text === key);
  return field && { at: field, holds: field.initializer };
};

/**
 * The place of the field or entry at `path` in JSON `text`. One that is not there falls back to the nearest above it that is.
 * Undefined when the text is not a JSON object or nothing of the path is there. A line is never made up.
 */
export function placeInJson(text: string, path: JsonPath): Place | undefined {
  const file = ts.parseJsonText("file.json", text);
  const root = file.statements[0]?.expression;
  if (root === undefined || !ts.isObjectLiteralExpression(root)) return undefined;
  let at: ts.Node | undefined;
  let here: ts.Expression = root;
  for (const key of path) {
    const next = child(here, key);
    if (next === undefined) break;
    at = next.at;
    here = next.holds;
  }
  if (at === undefined) return undefined;
  const lines = text.split("\n");
  // Counted here, because the compiler also ends a line at U+2028, which JSON allows inside a string.
  const index = text.slice(0, at.getStart(file)).split("\n").length - 1;
  const bare = (line: string) => line.replace(/\r$/, "");
  const from = Math.max(0, index - 1);
  const to = Math.min(lines.length - 1, index + 1);
  return {
    line: index + 1,
    snippet: bare(lines[index]!),
    ...(to > from ? { context: { startLine: from + 1, endLine: to + 1, snippet: bare(lines.slice(from, to + 1).join("\n")) } } : {}),
  };
}
