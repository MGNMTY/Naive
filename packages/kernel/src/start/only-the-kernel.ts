// What an application's own files may name: effect, the kernel's one way in, and each other. With no way to a file, a
// database, a vendor or the network, all it does goes through the runtime, which reaches the world by the services its
// programs name. tsc cannot say this, because Node's own modules are there for whoever imports them, so this reads the files.
// It starts at the application's entry and follows its imports, so no file it uses is left out.
//
// What it does not stop is code written to hide what it does, such as a function built from text through a prototype.

import { dirname, join, normalize } from "node:path";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as host from "../host.ts";

/** What JavaScript itself has, and so no way out of the process. It is asked of an empty realm, so nothing is listed twice. */
const LANGUAGE = new Set<string>(runInNewContext("Object.getOwnPropertyNames(globalThis)") as string[]);
/** These make code from text, start another program, print, or give everything there is by one name. */
for (const name of ["eval", "Function", "globalThis", "WebAssembly", "console"]) LANGUAGE.delete(name);
/** Of what a host adds to the language, what only works a value out. */
for (const name of ["arguments", "URL", "URLSearchParams", "TextEncoder", "TextDecoder", "structuredClone", "atob", "btoa"]) LANGUAGE.add(name);
/** The part of the kernel's way in that is for whoever runs the application. */
const HOSTS = new Set<string>(Object.keys(host));

const parentUses = (id: ts.Identifier): boolean => {
  const p = id.parent;
  if (ts.isPropertyAccessExpression(p)) return p.expression === id;
  if (ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p)) return "initializer" in p && p.initializer === id;
  if (ts.isBindingElement(p)) return p.initializer === id;
  return !(ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p) || ts.isImportSpecifier(p) || ts.isExportSpecifier(p) || ts.isMetaProperty(p));
};

/**
 * What an application's files reach past the runtime, each with its line. `read` gives a file's text, or null for none.
 * `entry` and `kernel`, which is the kernel's index.ts, are paths written the same way. Pure but for `read`.
 */
export const pastTheKernel = (entry: string, kernel: string, read: (path: string) => string | null): readonly string[] => {
  const folder = dirname(entry), out: string[] = [], files = [normalize(entry)];
  for (const file of files) {
    const text = read(file);
    if (text === null) { out.push(`${file} is not there`); continue; }
    const src = ts.createSourceFile(file, text, ts.ScriptTarget.ESNext, true), declared = new Set<string>(), used: ts.Identifier[] = [];
    const says = (at: ts.Node, why: string) => { out.push(`${file}:${src.getLineAndCharacterOfPosition(at.getStart()).line + 1} ${why}`); };
    const imports = (at: ts.ImportDeclaration | ts.ExportDeclaration, from: string) => {
      if (from === "effect") return;
      const target = from.startsWith(".") ? normalize(join(dirname(file), from)) : null;
      if (target !== kernel) {
        if (target === null) says(at, `imports ${from}`);
        else if (!target.startsWith(`${folder}/`)) says(at, `imports ${target}, outside its own folder`);
        else if (!files.includes(target)) files.push(target);
        return;
      }
      const names = ts.isImportDeclaration(at) ? at.importClause?.namedBindings : at.exportClause;
      if (!names || !(ts.isNamedImports(names) || ts.isNamedExports(names))) return says(at, "takes the whole kernel by one name, so nobody sees what it uses");
      for (const { name, propertyName } of names.elements) { const it = (propertyName ?? name).text; if (HOSTS.has(it)) says(at, `takes ${it}, which is for the host that runs it`); }
    };
    const visit = (n: ts.Node): void => {
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) imports(n, n.moduleSpecifier.text);
      if (ts.isImportEqualsDeclaration(n) || (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword)) says(n, "imports while it runs, so nobody can say what");
      // Types are gone before the code runs.
      if (ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n)) return;
      if (ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return;
      if (ts.isPropertyAccessExpression(n) && n.name.text === "constructor") says(n, "reaches for a constructor, which makes code from text");
      if (ts.isIdentifier(n)) { if (("name" in n.parent && n.parent.name === n) && !ts.isPropertyAccessExpression(n.parent)) declared.add(n.text); else if (parentUses(n)) used.push(n); }
      ts.forEachChild(n, visit);
    };
    visit(src);
    for (const n of used) if (!declared.has(n.text) && !LANGUAGE.has(n.text)) says(n, `uses ${n.text}, which this machine gives and not the runtime`);
  }
  return out;
};
