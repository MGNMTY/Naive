// The tests and checks this repository has and never runs. A check nobody runs looks the same as one that passes, so each
// is named, with why it counts as not run:
//
//   never runs           a test, a `check-*` or a `lint-*` that no step of test.ts, no workflow and no code that runs reaches
//   runs something else  a rule of rules/registry.ts whose command does not run the file it names
//
// What starts a file: a step of test.ts, a workflow, a script of a package.json, or a corpus case that must pass on the
// repository unchanged. What it starts reaches what it imports, and each check it hands to a call by its file name, which is
// how a test starts one as its own process. A name in a comment, a list or a table of descriptions starts nothing.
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
export interface Unrun { readonly file: string; readonly why: "never runs" | "runs something else" }

/** Every test and check nothing runs, by file. Pure. */
export function unrun(_tree: Tree): Unrun[] {
  throw new Error("not written yet");
}
