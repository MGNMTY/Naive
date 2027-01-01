#!/usr/bin/env node
// Says where each thing our checks found wrong stands, as the Bug of Essence 1.2 (EE-731, EE-804). It reads the log of
// one run of the checks and, when given, of a later one. It stores nothing. The
// answer also rests on the build records, the claims, git's history and GitHub, as they are when it is asked.
//
//   daedalus check all > ../found.sarif         (on the commit where it was found, with every change committed)
//   daedalus check all > ../later.sarif         (on a later one)
//   daedalus bugs ../found.sarif [../later.sarif] [--items] [--agent <harness>:<session>] [--root <dir>]
//
// The logs stand outside the repository: a new file in it is a change that is not committed, and such a log names no commit.
// With --items it prints every checklist item of each bug with its answer. --agent names who asks, whose own claim is in
// nobody's way.
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { Effect } from "effect";
import { Refused } from "../../effect-base/src/errors.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { bugLines } from "../src/rules/bugs.ts";
import { readBugsHere } from "./essence-bugs-read.ts";
import { repository } from "../src/where.ts";

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const { values, positionals } = yield* Effect.try({ try: () => parseArgs({ allowPositionals: true, options: { items: { type: "boolean" }, agent: { type: "string" }, root: { type: "string" } } }), catch: (e) => new Refused({ rule: "usage", message: (e as Error).message }) });
    const [found, later] = positionals;
    if (found === undefined || positionals.length > 2) return yield* new Refused({ rule: "usage", message: "daedalus bugs <log of the checks> [<a later log>] [--items] [--agent <who asks>] [--root <dir>]" });
    const bugs = yield* readBugsHere(resolve(values.root ?? repository()), resolve(found), later === undefined ? null : resolve(later), values.agent);
    for (const line of bugLines(bugs, values.items === true)) console.log(line);
  }));
}
