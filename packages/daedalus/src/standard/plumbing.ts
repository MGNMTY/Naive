// Finds a piece of plumbing where the code defines it (./shape.ts, `Part`; EE-556). A line that only mentions a name,
// in a comment or a query, does not count, so a part that was taken out of the code is missing at once.
//
// What counts as the definition, by the file it is in:
//   .sql   table: `create table`; column: `table.column`, in `create table` or `alter table ... add`; guard: an index, a
//          constraint, a trigger or a policy, alone or as `table.guard`; function: `create function`; type: `create type`
//          or `create domain`; error: the code in a `refuse(...)` or `raise`; message: any other quoted word.
//   .ts    function: a function, a method or a `const`; type: a class, an interface or a type; error: a class or a quoted
//          word; message: a quoted word.
//   .json  type and column: a path of keys, such as `properties.consent_at`.
// An error or a message may say which function holds it, as `function.code`. Nothing is found in any other file.
import ts from "typescript";
import type { Part } from "./shape.ts";

/** One definition: its name, and the table, function or declaration it sits in ("" for none). */
interface Found { readonly kind: Part["kind"]; readonly owner: string; readonly name: string }

const blanks = (text: string): string => text.replace(/[^\n]/g, " ");

/** The SQL with its comments blanked, and the same with the words inside quotes blanked too. Positions stay. Pure. */
function withoutComments(sql: string): { readonly code: string; readonly bare: string } {
  const pieces = sql.match(/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|[^'\-/]+|[\s\S]/g) ?? [];
  const isComment = (p: string) => p.startsWith("--") || p.startsWith("/*");
  return {
    code: pieces.map((p) => (isComment(p) ? blanks(p) : p)).join(""),
    bare: pieces.map((p) => (isComment(p) ? blanks(p) : p.length > 1 && p.startsWith("'") ? `'${blanks(p.slice(1, -1))}'` : p)).join(""),
  };
}

/** Where the bracket opened at `open` closes. Pure. */
function closing(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")" && --depth === 0) return i;
  }
  return text.length;
}

/** The parts of a list that a comma outside every bracket separates. Pure. */
function listed(text: string): readonly string[] {
  const out = [""];
  let depth = 0;
  for (const c of text) {
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (c === "," && depth === 0) out.push("");
    else out[out.length - 1] += c;
  }
  return out;
}

const ID = String.raw`(?:"?\w+"?\.)?"?(\w+)"?`;
const NOT_A_COLUMN = new Set(["primary", "foreign", "unique", "check", "constraint", "exclude", "like"]);

function inSql(sql: string): readonly Found[] {
  const { code, bare } = withoutComments(sql);
  const out: Found[] = [];
  const holders: { readonly name: string; readonly from: number; readonly to: number }[] = [];
  const each = (pattern: string, take: (m: RegExpExecArray) => void) => { for (const m of bare.matchAll(new RegExp(pattern, "gi"))) take(m); };

  each(String.raw`\bcreate\s+(?:unlogged\s+|temp(?:orary)?\s+)?table\s+(?:if\s+not\s+exists\s+)?${ID}\s*\(`, (m) => {
    const table = m[1]!, open = m.index + m[0].length - 1, to = closing(bare, open);
    out.push({ kind: "table", owner: "", name: table });
    holders.push({ name: table, from: open, to });
    for (const line of listed(bare.slice(open + 1, to))) {
      const first = /^\s*"?(\w+)/.exec(line)?.[1];
      if (first !== undefined && !NOT_A_COLUMN.has(first.toLowerCase())) out.push({ kind: "column", owner: table, name: first });
      for (const c of line.matchAll(/\bconstraint\s+"?(\w+)/gi)) out.push({ kind: "guard", owner: table, name: c[1]! });
    }
  });
  each(String.raw`\balter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?${ID}([^;]*)`, (m) => {
    for (const c of m[2]!.matchAll(/\badd\s+(?:(column|constraint)\s+)?(?:if\s+not\s+exists\s+)?"?(\w+)/gi)) {
      if (c[1]?.toLowerCase() === "constraint") out.push({ kind: "guard", owner: m[1]!, name: c[2]! });
      else if (!NOT_A_COLUMN.has(c[2]!.toLowerCase())) out.push({ kind: "column", owner: m[1]!, name: c[2]! });
    }
  });
  each(String.raw`\bcreate\s+(?:unique\s+)?index\s+(?:concurrently\s+)?(?:if\s+not\s+exists\s+)?"?(\w+)"?\s+on\s+(?:only\s+)?${ID}`, (m) => out.push({ kind: "guard", owner: m[2]!, name: m[1]! }));
  each(String.raw`\bcreate\s+(?:or\s+replace\s+)?(?:constraint\s+)?trigger\s+"?(\w+)"?[^;]*?\bon\s+${ID}`, (m) => out.push({ kind: "guard", owner: m[2]!, name: m[1]! }));
  each(String.raw`\bcreate\s+policy\s+"?(\w+)"?\s+on\s+${ID}`, (m) => out.push({ kind: "guard", owner: m[2]!, name: m[1]! }));
  each(String.raw`\bcreate\s+(?:type|domain)\s+${ID}`, (m) => out.push({ kind: "type", owner: "", name: m[1]! }));
  each(String.raw`\bcreate\s+(?:or\s+replace\s+)?(?:function|procedure)\s+${ID}\s*\(`, (m) => {
    out.push({ kind: "function", owner: "", name: m[1]! });
    const from = closing(bare, m.index + m[0].length - 1);
    const quote = /\$\w*\$/.exec(bare.slice(from));
    const starts = quote === null ? from : from + quote.index + quote[0].length;
    const ends = bare.indexOf(quote === null ? ";" : quote[0], starts);
    holders.push({ name: m[1]!, from: starts, to: ends < 0 ? bare.length : ends });
  });

  for (const m of code.matchAll(/'((?:[^']|'')*)'/g)) {
    const owner = holders.find((h) => h.from <= m.index && m.index < h.to)?.name ?? "";
    const refuses = /(?:\brefuse\s*\(|\braise\b[^;']*|\berrcode\s*=)\s*$/i.test(code.slice(Math.max(0, m.index - 80), m.index));
    out.push({ kind: refuses ? "error" : "message", owner, name: m[1]!.replaceAll("''", "'") });
  }
  return out;
}

function inTypeScript(file: string, text: string): readonly Found[] {
  const out: Found[] = [];
  const visit = (node: ts.Node, owner: string): void => {
    let inside = owner;
    const named = (kind: Part["kind"], name: ts.Node | undefined) => {
      if (name === undefined || !(ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isPrivateIdentifier(name))) return;
      out.push({ kind, owner, name: name.text });
      inside = name.text;
    };
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isFunctionDeclaration(node) || ts.isMethodDeclaration(node) || ts.isVariableDeclaration(node)) named("function", node.name);
    else if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) named("type", node.name);
    else if (ts.isClassDeclaration(node)) { named("type", node.name); named("error", node.name); }
    else if (ts.isStringLiteralLike(node)) out.push({ kind: "message", owner, name: node.text }, { kind: "error", owner, name: node.text });
    ts.forEachChild(node, (child) => visit(child, inside));
  };
  visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest), "");
  return out;
}

/** The value a path of keys leads to exists in the JSON text. Pure. */
function hasPath(text: string, path: string): boolean {
  try {
    let at: unknown = JSON.parse(text);
    for (const key of path.split(".")) {
      if (typeof at !== "object" || at === null || !Object.hasOwn(at, key)) return false;
      at = (at as Record<string, unknown>)[key];
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Every place the text defines the part, each by the name that tells it from the others. None means the part is not
 * there, and more than one means its name does not say which is meant. Pure.
 */
export function definitionsOf(part: Pick<Part, "kind" | "file" | "name">, text: string): readonly string[] {
  if (part.file.endsWith(".json")) return (part.kind === "type" || part.kind === "column") && hasPath(text, part.name) ? [part.name] : [];
  const all = part.file.endsWith(".sql") ? inSql(text) : /\.[mc]?[jt]sx?$/.test(part.file) ? inTypeScript(part.file, text) : [];
  const full = (f: Found): string => (f.owner === "" ? f.name : `${f.owner}.${f.name}`);
  const fits = all.filter((f) => f.kind === part.kind && (full(f) === part.name || (part.kind !== "column" && f.name === part.name)));
  const names = [...new Set(fits.map(full))].sort();
  return names.includes(part.name) ? [part.name] : names;
}

/** The names of the tests a test file runs, with `…` where a name is worked out as it runs. Skipped ones are left out. Pure. */
export function testsIn(file: string, text: string): readonly string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const out: string[] = [];
  // Each function that names a test, and which of its arguments the name is: `test` itself, and a helper that hands it on.
  const names = new Map([["test", 0], ["it", 0]]);
  const calls: { readonly by: string; readonly args: readonly ts.Node[]; readonly within: ts.Node }[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) calls.push({ by: node.expression.text, args: node.arguments, within: node });
    ts.forEachChild(node, visit);
  };
  visit(source);
  /** The helper whose own argument `word` is, seen from `from`: its name, and which argument. */
  const helperOf = (from: ts.Node, word: string): readonly [string, number] | null => {
    for (let at: ts.Node | undefined = from.parent; at !== undefined; at = at.parent) {
      if (!ts.isFunctionLike(at)) continue;
      const which = at.parameters.findIndex((p) => ts.isIdentifier(p.name) && p.name.text === word);
      if (which < 0) continue;
      const named = ts.isFunctionDeclaration(at) ? at.name : ts.isVariableDeclaration(at.parent) ? at.parent.name : undefined;
      return named !== undefined && ts.isIdentifier(named) ? [named.text, which] : null;
    }
    return null;
  };
  const handedOn = new Set<ts.Node>();
  for (let more = true; more;) {
    more = false;
    for (const c of calls) {
      const name = names.has(c.by) ? c.args[names.get(c.by)!] : undefined;
      const helper = name !== undefined && ts.isIdentifier(name) ? helperOf(c.within, name.text) : null;
      if (helper === null || handedOn.has(c.within)) continue;
      handedOn.add(c.within);
      names.set(...helper);
      more = true;
    }
  }
  for (const c of calls) {
    const name = names.has(c.by) && !handedOn.has(c.within) ? c.args[names.get(c.by)!] : undefined;
    if (name === undefined) continue;
    if (ts.isStringLiteralLike(name)) out.push(name.text);
    else out.push(ts.isTemplateExpression(name) ? name.head.text + name.templateSpans.map((s) => `…${s.literal.text}`).join("") : "…");
  }
  return out;
}
