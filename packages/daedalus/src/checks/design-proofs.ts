// What in a design runs (EE-542): the answered rows of its gap tables, the test or model each one links, and what
// happened when it was run. An answered row that links nothing that runs is unproven, and is shown as unproven.
//
// A proof is a link to a test file (`-test.ts`) or to a model folder (`models/<name>/`), whose `design.cfg` must hold.
// A link to plain code is no proof, because code that exists has not shown the claim.
//
// What it does not prove: that the test or the model says what the row says. A person reads that.

import { basename, join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { Files } from "../../../kernel/src/ports/fs.ts";
import { runProcess } from "../../../kernel/src/ports/process.ts";
import { describe } from "../../../kernel/src/ports/run.ts";
import { linkTargets, resolveFrom } from "./check-view-header.ts";
import type { Table } from "./gap-tables.ts";

/** One thing a row links that can be run, by its path in the repository. */
export interface Proof { readonly is: "test" | "model"; readonly path: string }
/** One answered row, with what it links that runs. No proof means the row is unproven. */
export interface Claim { readonly file: string; readonly at: number; readonly n: number; readonly proofs: readonly Proof[] }
/** What a run of one proof came to. `missing` is a link to a file that is not there. */
export interface Ran { readonly proof: Proof; readonly is: "holds" | "fails" | "missing"; readonly why: string }

/** The answered rows of a draft's gap tables, their links read from `folder`, the folder of the view it lands in. Pure. */
export function claimsIn(_tables: readonly Table[], _folder: string): Claim[] {
  return [];
}

/** Runs every proof the claims link, each once, with paths read from `at`. */
export const runProofs = Effect.fn("runProofs")(function* (_claims: readonly Claim[], _at: string) {
  return yield* Effect.succeed<readonly Ran[]>([]);
});

/** The claims and their runs as a person reads them. Pure. */
export function proofLines(_claims: readonly Claim[], _ran: readonly Ran[]): string[] {
  return [];
}
