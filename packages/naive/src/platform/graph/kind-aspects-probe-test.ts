// The kind contract refuses each broken kind at compile time: each case below is the valid kind in
// kind-aspects-probe.ts with one thing broken, and tsc must report an error on it. Run: node <this file>.
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const here = dirname(fileURLToPath(import.meta.url));
/** The probe compiles alone, so it names the file that adds Naive's words to the kernel's. */
const header = `import type {} from "./naive-words.ts";\nimport { guard, none, type KernelKind } from "./kind-aspects.ts";\nimport { ok, Transfer, ReadBack } from "./kind-aspects-probe.ts";\nimport type { M } from "./kind-aspects-probe.ts";\n`;
/** Each broken kind, and what tsc must say about it: an error of any other kind would mean the case broke for a reason of its own. */
const cases: Readonly<Record<string, { readonly body: string; readonly says: RegExp }>> = {
  badRead: { says: /"naive:cites"' is not assignable to parameter of type '"naive:feeds"'/, body: 'const badRead: KernelKind<"open" | "paid", null, M> = { ...ok, guards: { g: guard(["naive:feeds"], ({ depends }) => (depends("naive:cites").length ? null : "x")) } };' },
  badWord: { says: /'"feeds"' is not assignable to type '"contains".*"naive:feeds"/, body: 'const badWord: KernelKind<"open" | "paid", null, M> = { ...ok, guards: { g: guard(["feeds"], () => null) } };' },
  badIrrev: { says: /'"none"' is not assignable to type '"person"'/, body: 'const badIrrev: KernelKind<"open" | "paid", null, M> = { ...ok, effects: [{ on: "pay", program: Transfer, reconcile: ReadBack, bound: { seconds: 1 }, undo: "irreversible", approval: "none" }] };' },
  badNone: { says: /"public-to-box"' is not assignable to type '"no-outside-world"'/, body: 'const badNone: KernelKind<"open" | "paid", null, M> = { ...ok, effects: none("public-to-box") };' },
  missing: { says: /'effects' is missing/, body: 'const { effects: _e, ...noEffects } = ok; const missing: KernelKind<"open" | "paid", null, M> = noEffects;' },
  literal: { says: /\[Made\]/, body: 'const literal: KernelKind<"open" | "paid", null, M> = { ...ok, guards: { g: { reads: ["naive:feeds"], test: () => null } } };' },
};
const options: ts.CompilerOptions = { strict: true, noEmit: true, allowImportingTsExtensions: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022, skipLibCheck: true };
const errorsOf = (body: string): readonly string[] => {
  const file = join(here, "probe-case.ts");
  const host = ts.createCompilerHost(options);
  const read = host.readFile.bind(host);
  host.readFile = (f) => (f === file ? header + body + "\nexport {};\n" : read(f));
  const exists = host.fileExists.bind(host);
  host.fileExists = (f) => f === file || exists(f);
  const program = ts.createProgram([file], options, host);
  return ts.getPreEmitDiagnostics(program).filter((d) => d.file?.fileName === file).map((d) => ts.flattenDiagnosticMessageText(d.messageText, " "));
};
assert.deepEqual(errorsOf(""), [], "the valid kind compiles");
for (const [name, { body, says }] of Object.entries(cases)) assert.match(errorsOf(body).join("\n"), says, name);
console.log(`kind contract: the valid kind compiles and all ${Object.keys(cases).length} broken kinds are refused`);
