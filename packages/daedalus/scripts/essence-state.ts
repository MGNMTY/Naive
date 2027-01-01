#!/usr/bin/env node
// Says where a change's builds stand as the four things Essence gives for a build (../src/essence/build-things.ts), from
// what git and GitHub hold and never from a status somebody wrote.
//
//   node packages/daedalus/scripts/essence-state.ts [--base origin/main] [--head HEAD] [--pr <number>] [--repo <owner/name>] [--root <dir>] [--items] [--to-do] [--case [--json]]
//
// It runs the preflight for the six gates, reads each build record the change carries at the head, and with --pr asks
// GitHub whether the build is taken, tested, verified and landed. Without --pr those count as not there, and it says so.
// It works out each build's rank from the views it realizes (../src/essence/rank.ts) and prints it. With --pr it also
// prints when the build reached each state and whether it went back (../src/essence/history.ts, EE-796). With --items it
// prints every checklist item of a build's three things with how it stands and what says so (EE-789). With --to-do it
// prints what may be done on the build now, and what each of the other activities waits for (EE-791).
//
// With --case it prints the build's assurance case instead (../src/rules/build-case.ts, EE-801): what is claimed of it,
// what each claim rests on, and who made that evidence, when and where it is. With --items it also prints each claim that is asserted, and --json prints the case itself.
//
// Nobody has to ask: the preflight and the health run tell the same (essence-told.ts).
import { Effect } from "effect";
import { Refused } from "../../effect-base/src/errors.ts";
import { mainRef } from "../../effect-base/src/main-ref.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { caseLines } from "../src/rules/build-case.ts";
import { out } from "../src/essence/state.ts";
import { repository } from "../src/where.ts";
import { repoAt } from "./catch-up.ts";
import { casesOf, tell } from "./essence-told.ts";
import { preflight } from "./preflight.ts";

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const root = arg("--root") ?? repository();
  await runMain(Effect.gen(function* () {
    const base = arg("--base") ?? (yield* mainRef(root)), head = arg("--head") ?? "HEAD", pr = arg("--pr");
    if (pr !== undefined && !/^[1-9]\d*$/.test(pr)) return yield* new Refused({ rule: "usage", message: `--pr is a pull request number: got "${pr}"` });
    if ((yield* out(root, "git", ["diff", "--name-only", `${base}...${head}`])).trim() === "") { console.log("not a build (nothing changed): it has none of the four things"); return; }
    const ready = yield* preflight(root, base, head);
    if (ready.state === "exempt") { console.log(`not a build (${ready.kind}): it has none of the four things`); return; }
    if (ready.builds.length === 0) { console.log("(no build record)\n  Requirement Item: (no state)   Software System Element: (no state)   Task: (no state)\n  Requirement Item::Identified: \"The Requirement Item is logged.\" it has no build record"); return; }
    const repo = pr === undefined ? "" : yield* repoAt(root, arg("--repo"));
    const change = { base, head, builds: ready.builds, readiness: ready.state, pull: pr === undefined ? null : { repo, pr: Number(pr) } };
    if (args.includes("--case")) {
      const cases = yield* casesOf(root, change);
      console.log(args.includes("--json") ? JSON.stringify(cases, null, 2) : cases.map((c) => caseLines(c, args.includes("--items")).join("\n")).join("\n\n"));
      return;
    }
    const lines = yield* tell(root, change, { items: args.includes("--items"), toDo: args.includes("--to-do") });
    for (const line of lines) console.log(line);
  }));
}
