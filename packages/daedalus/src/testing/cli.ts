// The build kit's testing phase from the command line (EE-359).
//
//   node packages/daedalus/src/testing/cli.ts canary [--root <dir>]
//   node packages/daedalus/src/testing/cli.ts health [--root <dir>] [--repo <owner/name> --run <url>]
//   node packages/daedalus/src/testing/cli.ts due --event <schedule|workflow_dispatch|push> [--before <n> --after <n>]
//
// canary runs every case of this kit's corpus against the checkout at --root (default: the working folder) and checks
// the corpus covers the tree; it exits 1 when a case does not reach its verdict or a gap is found. health does the same
// and, given --repo, opens, comments on or closes one issue per check (label daedalus-health). due prints due=true or
// due=false for the workflow. The corpus read is the one beside this file, so a released kit runs its own corpus
// against another checkout.
import { Effect } from "effect";
import { runMain } from "../../../naive/src/core/effect/run.ts";

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.sync(() => { console.error("not built"); process.exitCode = 2; }));
}
