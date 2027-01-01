#!/usr/bin/env node
// Says where the whole system stands as the seven main things of Essence's kernel (EE-798): the state of each, and what
// is still in the way of its next one. The answers are the repository's own (../../../docs/master/daedalus/seven.json), and
// an answer counts only while the sentences it points to stand.
//
//   node packages/daedalus/scripts/essence-seven.ts [--root <dir>] [--items]
//
// With --items it prints every checklist item with its answer. It reports and refuses nothing. The health run tells the
// same (essence-told.ts).
import { Effect } from "effect";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { ANSWERS, sevenTold } from "../src/essence/seven-read.ts";
import { repository } from "../src/where.ts";

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2), i = args.indexOf("--root");
  await runMain(Effect.gen(function* () {
    const lines = yield* sevenTold((i >= 0 ? args[i + 1] : undefined) ?? repository(), args.includes("--items"));
    for (const line of lines.length === 0 ? [`this repository has not answered the seven things: there is no ${ANSWERS}`] : lines) console.log(line);
  }));
}
