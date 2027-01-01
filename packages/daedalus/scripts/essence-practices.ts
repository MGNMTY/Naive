#!/usr/bin/env node
// Prints pstack's playbooks as practices of OMG Essence, and where the installed pstack no longer matches them (EE-800).
//
//   node packages/daedalus/scripts/essence-practices.ts [--all] [--pstack <folder>]
//
// With --all it prints every field of each practice. Without --pstack it takes the newest pstack in this person's Claude
// Code. It reports and refuses nothing.
import { homedir } from "node:os";
import { Effect } from "effect";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { installedUnder, practicesTold } from "../src/essence/practices-read.ts";

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2), i = args.indexOf("--pstack");
  await runMain(Effect.gen(function* () {
    const folder = i >= 0 ? args[i + 1] ?? null : yield* installedUnder(homedir());
    for (const line of yield* practicesTold(folder, args.includes("--all"))) console.log(line);
  }));
}
