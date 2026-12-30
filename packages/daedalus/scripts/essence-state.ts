#!/usr/bin/env node
// Says where a change's builds stand as the four things Essence gives for a build (../src/essence/build-things.ts), from
// what git and GitHub hold and never from a status somebody wrote.
//
//   node packages/daedalus/scripts/essence-state.ts [--base origin/main] [--head HEAD] [--pr <number>] [--repo <owner/name>]
//
// It runs the preflight for the six gates, reads each build record the change carries at the head, and with --pr asks
// GitHub whether the build is taken, tested, verified and landed. Without --pr those count as not there, and it says so.
// It works out each build's rank from the views it realizes (../src/essence/rank.ts) and prints it. With --pr it also
// records each change of state since the build was last seen (../src/essence/watch.ts).
import { DateTime, Effect } from "effect";
import { CannotRun, Refused } from "../../effect-base/src/errors.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { BuildRecord, FIVE_STEP, FiveStepEntry, preflight } from "./preflight.ts";
import { BUILD_DIRS } from "../src/builds.ts";
import { checkViewInterfaces } from "../src/checks/check-view-interfaces.ts";
import { thingsOf } from "../src/essence/build-things.ts";
import { factsOf, linesOf } from "../src/essence/facts.ts";
import { rankOf } from "../src/essence/rank.ts";
import { onGitHub, out, read, run } from "../src/essence/state.ts";
import { statesLog, watch } from "../src/essence/watch.ts";
import { BEFORE } from "../../statechart/src/alpha.ts";
import { rankViews } from "./claims.ts";
import { mainRef } from "../../effect-base/src/main-ref.ts";
import { repository } from "../src/where.ts";

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const root = repository();
  await runMain(Effect.gen(function* () {
    const base = arg("--base") ?? (yield* mainRef(root)), head = arg("--head") ?? "HEAD", pr = arg("--pr");
    if (pr !== undefined && !/^[1-9]\d*$/.test(pr)) return yield* new Refused({ rule: "usage", message: `--pr is a pull request number: got "${pr}"` });
    if ((yield* out(root, "git", ["diff", "--name-only", `${base}...${head}`])).trim() === "") { console.log("not a build (nothing changed): it has none of the four things"); return; }
    const ready = yield* preflight(root, base, head);
    if (ready.state === "exempt") { console.log(`not a build (${ready.kind}): it has none of the four things`); return; }
    if (ready.builds.length === 0) { console.log("(no build record)\n  Requirement Item: (no state)   Software System Element: (no state)   Task: (no state)\n  Requirement Item::Identified: it is logged: it has no build record"); return; }
    const viewRank = rankViews((yield* checkViewInterfaces()).edges);
    for (const id of ready.builds) {
      let found: { readonly path: string; readonly text: string } | undefined;
      for (const dir of BUILD_DIRS) {
        const shown = yield* run(root, "git", ["show", `${head}:${dir}/${id}.json`]);
        if (shown.status === 0) { found = { path: `${dir}/${id}.json`, text: shown.stdout }; break; }
      }
      if (found === undefined) return yield* new CannotRun({ message: `the record of ${id} is not at ${head}` });
      const record = yield* read(BuildRecord, found.path, found.text);
      const planPath = `${FIVE_STEP}/${record.five_step}.json`;
      const planLine = (yield* run(root, "git", ["cat-file", "-e", `${base}:${planPath}`])).status === 0;
      const plan = yield* run(root, "git", ["show", `${head}:${planPath}`]);
      const planned = plan.status === 0 ? (yield* read(FiveStepEntry, planPath, plan.stdout)).date : null;
      const repo = arg("--repo") ?? (/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/.exec((yield* out(root, "git", ["remote", "get-url", "origin"])).trim())?.[1] ?? "");
      const github = pr === undefined ? null : yield* onGitHub(root, repo, Number(pr), id);
      const facts = factsOf({ record, planLine, readiness: ready.state, planned, rank: rankOf(record.realizes, viewRank), github });
      console.log(`${id}: rank ${rankOf(record.realizes, viewRank)}, the most views that depend on a view it realizes (${record.realizes.join(", ")})`);
      const things = thingsOf(facts);
      for (const line of linesOf(id, things, github !== null)) console.log(line);
      // Only a sight that asked GitHub is recorded: without it, taken, tested and landed count as not there, and the
      // log would show a build going back that never did.
      if (github !== null) {
        const moved = yield* watch(yield* statesLog(root), id, { "Requirement Item": things.requirement ?? BEFORE, "Software System Element": things.element ?? BEFORE, Task: things.task ?? BEFORE }, DateTime.formatIso(yield* DateTime.now));
        for (const c of moved) console.log(`  recorded: ${c.thing} ${c.from} -> ${c.to}`);
      }
    }
  }));
}
