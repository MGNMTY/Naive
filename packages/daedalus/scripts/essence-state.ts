#!/usr/bin/env node
// Says where a change's builds stand as the four things Essence gives for a build (../src/essence/build-things.ts), from
// what git and GitHub hold and never from a status somebody wrote.
//
//   node packages/daedalus/scripts/essence-state.ts [--base origin/main] [--head HEAD] [--pr <number>] [--repo <owner/name>] [--items] [--to-do]
//
// It runs the preflight for the six gates, reads each build record the change carries at the head, and with --pr asks
// GitHub whether the build is taken, tested, verified and landed. Without --pr those count as not there, and it says so.
// It works out each build's rank from the views it realizes (../src/essence/rank.ts) and prints it. With --pr it also
// records each change of state since the build was last seen (../src/essence/watch.ts). With --items it prints every
// item of the standard's checklists with how it stands and what says so (EE-789). With --to-do it prints what may be done
// on the build now, and what each of the other activities waits for (EE-791).
import { DateTime, Effect } from "effect";
import { Refused } from "../../effect-base/src/errors.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { preflight } from "./preflight.ts";
import { buildOf } from "./essence-read.ts";
import { parseTokens } from "./token-line.ts";
import { checkViewInterfaces } from "../src/checks/check-view-interfaces.ts";
import { thingsOf } from "../src/essence/build-things.ts";
import { factsOf, itemLinesOf, linesOf } from "../src/essence/facts.ts";
import { rankOf } from "../src/essence/rank.ts";
import { alsoOnGitHub, onGitHub, out } from "../src/essence/state.ts";
import { standingOf, toDoLines } from "../src/essence/to-do.ts";
import { statesLog, watch } from "../src/essence/watch.ts";
import { BEFORE } from "../../statechart/src/alpha.ts";
import { rankViews } from "./claims.ts";
import { mainRef } from "../../effect-base/src/main-ref.ts";
import { repository } from "../src/where.ts";

/** The tokens a pull request's text reports, in and out together, or null when it gives none. */
const spentOf = (body: string): number | null => { const t = parseTokens(body); return t === null ? null : t.in + t.out; };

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
    if (ready.builds.length === 0) { console.log("(no build record)\n  Requirement Item: (no state)   Software System Element: (no state)   Task: (no state)\n  Requirement Item::Identified: \"The Requirement Item is logged.\" it has no build record"); return; }
    const { edges } = yield* checkViewInterfaces();
    const viewRank = rankViews(edges);
    for (const id of ready.builds) {
      const read = yield* buildOf(root, { base, head, alone: ready.builds.length === 1 }, id, edges);
      const { record } = read;
      const repo = arg("--repo") ?? (/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/.exec((yield* out(root, "git", ["remote", "get-url", "origin"])).trim())?.[1] ?? "");
      const github = pr === undefined ? null : yield* onGitHub(root, repo, Number(pr), id);
      const alsoGitHub = pr === undefined ? null : yield* alsoOnGitHub(root, repo, Number(pr));
      const facts = factsOf({ ...read, readiness: ready.state, rank: rankOf(record.realizes, viewRank), github, alsoGitHub, tokensSpent: spentOf(alsoGitHub?.body ?? "") });
      console.log(`${id}: rank ${rankOf(record.realizes, viewRank)}, the most views that depend on a view it realizes (${record.realizes.join(", ")})`);
      const things = thingsOf(facts);
      for (const line of linesOf(id, things, github !== null)) console.log(line);
      if (args.includes("--items")) for (const line of itemLinesOf(facts)) console.log(line);
      if (args.includes("--to-do")) for (const line of toDoLines(standingOf(facts))) console.log(line);
      // Only a sight that asked GitHub is recorded: without it, taken, tested and landed count as not there, and the
      // log would show a build going back that never did.
      if (github !== null) {
        const moved = yield* watch(yield* statesLog(root), id, { "Requirement Item": things.requirement ?? BEFORE, "Software System Element": things.element ?? BEFORE, Task: things.task ?? BEFORE }, DateTime.formatIso(yield* DateTime.now));
        for (const c of moved) console.log(`  recorded: ${c.thing} ${c.from} -> ${c.to}`);
      }
    }
  }));
}
