#!/usr/bin/env node
// Prints the waiting line in turn, read from GitHub (../src/essence/line.ts).
//
//   node packages/daedalus/scripts/essence-line.ts [--repo <owner/name>]
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { checkViewInterfaces } from "../src/checks/check-view-interfaces.ts";
import { linesOfLine, queuedLine } from "../src/essence/line.ts";
import { out } from "../src/essence/state.ts";
import { repository } from "../src/where.ts";
import { rankViews } from "./claims.ts";

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2), root = repository();
  const arg = (name: string): string | undefined => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  await runMain(Effect.gen(function* () {
    const repo = arg("--repo") ?? (/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/.exec((yield* out(root, "git", ["remote", "get-url", "origin"])).trim())?.[1] ?? "");
    if (repo === "") return yield* new CannotRun({ message: "no repository: pass --repo <owner/name>" });
    for (const l of linesOfLine(yield* queuedLine(root, repo, rankViews((yield* checkViewInterfaces()).edges)))) console.log(l);
  }));
}
