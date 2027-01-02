#!/usr/bin/env node
// Says where the whole system stands (EE-798, EE-805): the seven main things of Essence's kernel, and the system's goals.
// The goals answer four of the seven things' items, and one line says what to do next. A repository with no goals file and
// no seven.json is asked for the vision.
//
//   node packages/daedalus/scripts/essence-seven.ts [--root <dir>] [--items]
//
// With --items it prints every checklist item with its answer. It reports and refuses nothing but a seven.json that
// answers an item goals decide. The health run tells the same (essence-told.ts).
import { Effect } from "effect";
import { Files, nodeFs } from "../../effect-base/src/fs.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { ANSWERS } from "../src/essence/goals.ts";
import { GOALS, systemTold } from "../src/essence/goals-read.ts";
import { repository } from "../src/where.ts";

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2), i = args.indexOf("--root");
  const today = new Date().toISOString().slice(0, 10);
  const lines = await Effect.runPromise(systemTold((i >= 0 ? args[i + 1] : undefined) ?? repository(), today, args.includes("--items")).pipe(Effect.provideService(Files, nodeFs)));
  for (const line of lines.length === 0 ? [`this repository has not answered the seven things: there is no ${GOALS}`] : lines) console.log(line);
}
