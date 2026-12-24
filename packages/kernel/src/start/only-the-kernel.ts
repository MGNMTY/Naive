// What an application's own files may name: effect, the kernel's one way in, and each other. With no way to a file, a
// database, a vendor or the network, all it does goes through the runtime, which reaches the world by the services its
// programs name. tsc cannot say this, because Node's own modules are there for whoever imports them, so this reads the files.
// It starts at the application's entry and follows its imports, so no file it uses is left out. A file it does not import
// is not its own: its day, its test and its host are such files, and they may name what they like.
//
// What it does not stop is code written to hide what it does, such as a function built from text through a prototype.

import { dirname, join, normalize } from "node:path";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as host from "./index.ts";

/** What JavaScript itself has, and so no way out of the process. It is asked of an empty realm, so nothing is listed twice. */
const LANGUAGE = new Set<string>(runInNewContext("Object.getOwnPropertyNames(globalThis)") as string[]);
/** These make code from text, start another program, print, or give everything there is by one name. */
for (const name of ["eval", "Function", "globalThis", "WebAssembly", "console"]) LANGUAGE.delete(name);
/** Of what a host adds to the language, what only works a value out. */
for (const name of ["arguments", "URL", "URLSearchParams", "TextEncoder", "TextDecoder", "structuredClone", "atob", "btoa"]) LANGUAGE.add(name);
/** The part of the kernel's way in that is for whoever runs the application. */
const HOSTS = new Set<string>(Object.keys(host));
/** Of effect, what runs work outside the runtime or reads the machine's settings. */
const OUTSIDE = new Set(["Config", "ConfigProvider", "ManagedRuntime", "Runtime"]);

const parentUses = (id: ts.Identifier): boolean => {
  const p = id.parent;
  if (ts.isPropertyAccessExpression(p)) return p.expression === id;
  if (ts.isPropertyAssignment(p) || ts.isMethodDeclaration(p) || ts.isPropertyDeclaration(p) || ts.isGetAccessor(p) || ts.isSetAccessor(p)) return "initializer" in p && p.initializer === id;
  if (ts.isBindingElement(p)) return p.initializer === id;
  return !(ts.isLabeledStatement(p) || ts.isBreakOrContinueStatement(p) || ts.isImportSpecifier(p) || ts.isExportSpecifier(p) || ts.isMetaProperty(p));
};

/** What a name stands for in this file: a declaration that is there when the code runs, or undefined. `declare` only says a thing is there. */
const declared = (checker: ts.TypeChecker, id: ts.Identifier): ts.Declaration | undefined =>
  (ts.isShorthandPropertyAssignment(id.parent) ? checker.getShorthandAssignmentValueSymbol(id.parent) : checker.getSymbolAtLocation(id))?.declarations?.find((d) => {
    for (let n: ts.Node = d; n; n = n.parent) if (ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === ts.SyntaxKind.DeclareKeyword)) return false;
    return true;
  });
/** The clock and the dice are the machine's. What a kind works out from them would come back different. */
const machines = (id: ts.Identifier): string | null => {
  const p = id.parent, part = ts.isPropertyAccessExpression(p) && p.expression === id ? p.name.text : null;
  if (id.text === "Math") return part === null || part === "random" ? "uses Math past its sums, and chance comes from effect's Random" : null;
  if (id.text !== "Date" || part === "parse" || part === "UTC" || (ts.isNewExpression(p) && p.expression === id && p.arguments?.length)) return null;
  return ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.InstanceOfKeyword ? null : "asks this machine for the time, which comes from effect's Clock";
};
/** One file as the compiler sees it, with nothing around it, so a name it does not declare stands for nothing. */
const alone = (file: string, text: string): { readonly src: ts.SourceFile; readonly checker: ts.TypeChecker } => {
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.ESNext, true);
  const program = ts.createProgram({ rootNames: [file], options: { noLib: true, noResolve: true, types: [], target: ts.ScriptTarget.ESNext, allowImportingTsExtensions: true, noEmit: true }, host: {
    getSourceFile: (name) => (name === file ? src : undefined), fileExists: (name) => name === file, readFile: () => undefined, writeFile: () => undefined,
    getDefaultLibFileName: () => "", getCurrentDirectory: () => "/", getCanonicalFileName: (name) => name, useCaseSensitiveFileNames: () => true, getNewLine: () => "\n",
  } });
  return { src, checker: program.getTypeChecker() };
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
    const { src, checker } = alone(file, text);
    const says = (at: ts.Node, why: string) => { out.push(`${file}:${src.getLineAndCharacterOfPosition(at.getStart()).line + 1} ${why}`); };
    const imports = (at: ts.ImportDeclaration | ts.ExportDeclaration, from: string) => {
      // Types are gone before the code runs.
      if (ts.isImportDeclaration(at) ? at.importClause?.isTypeOnly : at.isTypeOnly) return;
      const target = from.startsWith(".") ? normalize(join(dirname(file), from)) : null;
      if (target !== kernel && from !== "effect") {
        if (target === null) says(at, `imports ${from}`);
        else if (!target.startsWith(`${folder}/`)) says(at, `imports ${target}, outside its own folder`);
        else if (!files.includes(target)) files.push(target);
        return;
      }
      const names = ts.isImportDeclaration(at) ? at.importClause?.namedBindings : at.exportClause;
      if (!names || !(ts.isNamedImports(names) || ts.isNamedExports(names))) return says(at, `takes the whole of ${target ? "the kernel" : from} by one name, so nobody sees what it uses`);
      for (const { name, propertyName } of names.elements) { const it = (propertyName ?? name).text; if (target ? HOSTS.has(it) : OUTSIDE.has(it)) says(at, `takes ${it}, which is for the host that runs it`); }
    };
    const visit = (n: ts.Node): void => {
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) imports(n, n.moduleSpecifier.text);
      if (ts.isImportEqualsDeclaration(n) || (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword)) says(n, "imports while it runs, so nobody can say what");
      if (ts.isTypeNode(n) && !ts.isExpressionWithTypeArguments(n)) return;
      if (ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return;
      if ((ts.isIdentifier(n) && ((ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) || (ts.isBindingElement(n.parent) && (n.parent.propertyName ?? n.parent.name) === n)) || ts.isStringLiteralLike(n)) && n.text === "constructor") says(n, "reaches for a constructor, which makes code from text");
      if (ts.isPropertyAccessExpression(n) && /^run(Sync|Promise|Fork|Callback)/.test(n.name.text)) says(n, `uses ${n.name.text}, and only the host runs an effect`);
      if (ts.isIdentifier(n) && parentUses(n) && !declared(checker, n)) {
        const why = LANGUAGE.has(n.text) ? machines(n) : `uses ${n.text}, which this machine gives and not the runtime`;
        if (why) says(n, why);
      }
      ts.forEachChild(n, visit);
    };
    visit(src);
  }
  return out;
};
