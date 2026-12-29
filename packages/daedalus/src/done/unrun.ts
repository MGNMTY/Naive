// The tests and checks this repository has and never runs. A check nobody runs looks the same as one that passes, so each
// is named, with why it counts as not run:
//
//   never runs           a test, a `check-*` or a `lint-*` that no step of test.ts, no workflow and no code that runs reaches
//   runs something else  a rule of rules/registry.ts whose command does not run the file it names
//   has no check yet     a rule of rules/registry.ts that stands there before its own check is written
//
// What starts a file: a step of test.ts, a workflow, a script of a package.json, or a corpus case that must pass on the
// repository unchanged. What it starts reaches what it imports, and each check it hands to a call by its file name, which is
// how a test starts one as its own process. A name in a comment, a list or a table of descriptions starts nothing.
import { dirname, join, normalize } from "node:path";
import type { Rule } from "../rules/schema.ts";
import type { Case, CheckEntry } from "../testing/case.ts";

export interface Tree {
  /** Every code file's text, by path. */
  readonly code: ReadonlyMap<string, string>;
  /** The commands of test.ts, one string each. */
  readonly steps: readonly string[];
  /** The text of each workflow and package.json. */
  readonly scripts: readonly string[];
  readonly rules: readonly Rule[];
  readonly entries: readonly CheckEntry[];
  readonly cases: readonly Case[];
}
export interface Unrun { readonly file: string; readonly why: "never runs" | "runs something else" | "has no check yet" }

const TEST = /(?:^|\/)(?:[^/]*-)?test\.(?:ts|mjs)$/;
const CHECK = /(?:^|\/)(?:check|lint)-[^/]*\.(?:ts|mjs)$/;
/** Generators are named for the record they write, so `control-test.ts` there writes a control test and is none itself. */
const GENERATOR = /\/generators\//;
const IMPORT = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["'](\.{1,2}\/[^"']+)["']/g;
const TYPE_ONLY = /\b(?:import|export)\s+type\s+[^;]*?\bfrom\s*["'][^"']+["']/g;

const importsOf = (code: ReadonlyMap<string, string>, file: string): string[] =>
  [...(code.get(file) ?? "").replace(TYPE_ONLY, "").matchAll(IMPORT)].map((m) => normalize(join(dirname(file), m[1]!))).filter((f) => code.has(f));

/** A check named as an argument of a call, as in run("check-ready.ts", [dir]) or join(repo, "src/checks/check-pcf.ts"), or
 *  compared with the name of the check that ran, as in `check === "packages/naive/src/checks/check-assets.ts"`. */
const HANDED = /(?:===\s*|\([^()[\]{}]*?)["'`](?:[^"'`\n]*\/)?((?:check|lint)-[^"'`/\n]*\.ts)["'`]/g;

/** Every file reached from `from`: through imports, and through a check's name handed to a call. Pure. */
function reach(code: ReadonlyMap<string, string>, from: Iterable<string>): Set<string> {
  const checks = new Map([...code.keys()].filter((f) => CHECK.test(f)).map((f) => [f.slice(f.lastIndexOf("/") + 1), f]));
  const seen = new Set(from);
  for (const file of seen) {
    for (const next of importsOf(code, file)) seen.add(next);
    for (const [, name] of (code.get(file) ?? "").matchAll(HANDED)) {
      const next = checks.get(name!);
      if (next !== undefined) seen.add(next);
    }
  }
  return seen;
}

/** Every test and check nothing runs, by file. Pure. */
export function unrun(tree: Tree): Unrun[] {
  const { code } = tree;
  // A script of a package names a file from its own folder, so a match on the end of the path is enough there.
  const scripts = tree.scripts.join("\n");
  const inScripts = (file: string) => scripts.includes(file) || (file.startsWith("company/site/") && scripts.includes(file.slice("company/site/".length)));
  const inSteps = new Set(tree.steps.flatMap((s) => s.split(" ")));
  const onThisTree = new Set(tree.cases.filter((c) => c.expect === "pass" && !c.base?.length && !c.edits?.length).map((c) => tree.entries.find((e) => e.id === c.check)?.file));
  const started = [...code.keys()].filter((f) => inSteps.has(f) || onThisTree.has(f) || inScripts(f));
  const reached = reach(code, started);

  const found = new Map<string, Unrun["why"]>();
  for (const file of code.keys()) if ((TEST.test(file) || CHECK.test(file)) && !GENERATOR.test(file) && !reached.has(file)) found.set(file, "never runs");
  for (const r of tree.rules) {
    if (r.retired !== undefined) continue;
    if (r.run._tag === "none") found.set(r.id, "has no check yet");
    else if (r.run._tag === "command" && !r.run.argv.includes(r.file)) found.set(r.id, "runs something else");
  }
  return [...found].map(([file, why]) => ({ file, why })).sort((a, b) => (a.file < b.file ? -1 : 1));
}
