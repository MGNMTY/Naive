#!/usr/bin/env node
// Says where a change's builds stand as the four things Essence gives for a build (./build-things.ts), from what git
// and GitHub hold and never from a status somebody wrote.
//
//   node packages/daedalus/src/essence/state.ts [--base origin/main] [--head HEAD] [--pr <number>] [--repo <owner/name>]
//
// It runs the preflight for the six gates, reads each build record the change carries at the head, and with --pr asks
// GitHub whether the build is taken, tested, verified and landed. Without --pr those count as not there, and it says so.
// With --pr it also records each change of state since the build was last seen (./watch.ts).
// It works out each build's rank from the views it realizes (./rank.ts) and prints it. A record has no field for buy
// or build or for outside systems yet.
import { DateTime, Effect, Schema } from "effect";
import { BEFORE } from "../../../statechart/src/alpha.ts";
import { statesLog, watch } from "./watch.ts";
import { rankOf } from "./rank.ts";
import { CannotRun, Refused } from "../../../effect-base/src/errors.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { BuildRecord, FIVE_STEP, preflight } from "../../scripts/preflight.ts";
import { BUILD_DIRS } from "../builds.ts";
import { thingsOf } from "./build-things.ts";
import { factsOf, linesOf, type OnGitHub } from "./facts.ts";

const run = Effect.fn("essence.run")(function* (root: string, command: string, args: readonly string[]) {
  return yield* runProcess({ feature: "essence-state", command, args: [...args], cwd: root });
});
const out = Effect.fn("essence.out")(function* (root: string, command: string, args: readonly string[]) {
  const r = yield* run(root, command, args);
  if (r.status !== 0) return yield* new CannotRun({ message: `${command} ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});
const json = (what: string, text: string) => Effect.try({ try: () => JSON.parse(text) as unknown, catch: () => new CannotRun({ message: `${what} did not answer JSON` }) });

const Pull = Schema.Struct({ merged: Schema.Boolean, head: Schema.Struct({ sha: Schema.String }) });
const Runs = Schema.Struct({ check_runs: Schema.Array(Schema.Struct({ name: Schema.String, conclusion: Schema.NullOr(Schema.String), started_at: Schema.NullOr(Schema.String) })) });
const Status = Schema.Struct({ statuses: Schema.Array(Schema.Struct({ context: Schema.String, state: Schema.String })) });
const read = <A>(schema: Schema.Codec<A, unknown>, what: string, text: string) =>
  json(what, text).pipe(Effect.flatMap((raw) => Schema.decodeUnknownEffect(schema)(raw)), Effect.mapError((e) => (e instanceof CannotRun ? e : new CannotRun({ message: `${what}: ${String(e)}` }))));

/** What GitHub says of one pull request's head, and whether the build's claim ref exists. */
export const onGitHub = Effect.fn("essence.onGitHub")(function* (root: string, repo: string, pr: number, build: string) {
  const pull = yield* read(Pull, `pull request ${pr}`, yield* out(root, "gh", ["api", `repos/${repo}/pulls/${pr}`]));
  const runs = yield* read(Runs, "check runs", yield* out(root, "gh", ["api", `repos/${repo}/commits/${pull.head.sha}/check-runs?per_page=100`]));
  const status = yield* read(Status, "statuses", yield* out(root, "gh", ["api", `repos/${repo}/commits/${pull.head.sha}/status`]));
  const last = (name: string) => runs.check_runs.filter((r) => r.name === name).sort((a, b) => (a.started_at ?? "").localeCompare(b.started_at ?? "")).at(-1);
  const tests = runs.check_runs.filter((r) => r.name === "test").sort((a, b) => (a.started_at ?? "").localeCompare(b.started_at ?? "")).at(-1);
  const verdict = status.statuses.find((s) => s.context === "verifier")?.state;
  const claim = yield* run(root, "git", ["ls-remote", "--exit-code", "origin", `refs/claims/${build}`]);
  return { claimed: claim.status === 0, preflight: last("preflight")?.conclusion === "success", testsPass: tests?.conclusion === "success", verifier: verdict === "success" ? "pass" : verdict === "failure" ? "fail" : null, merged: pull.merged } satisfies OnGitHub;
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const arg = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const root = new URL("../../../..", import.meta.url).pathname;
  await runMain(Effect.gen(function* () {
    const base = arg("--base") ?? "origin/main", head = arg("--head") ?? "HEAD", pr = arg("--pr");
    if (pr !== undefined && !/^[1-9]\d*$/.test(pr)) return yield* new Refused({ rule: "usage", message: `--pr is a pull request number: got "${pr}"` });
    if ((yield* out(root, "git", ["diff", "--name-only", `${base}...${head}`])).trim() === "") { console.log("not a build (nothing changed): it has none of the four things"); return; }
    const ready = yield* preflight(root, base, head);
    if (ready.state === "exempt") { console.log(`not a build (${ready.kind}): it has none of the four things`); return; }
    if (ready.builds.length === 0) { console.log("(no build record)\n  Requirement Item: (no state)   Software System Element: (no state)   Task: (no state)\n  Requirement Item::Identified: it is logged: it has no build record"); return; }
    const { checkViewInterfaces } = yield* Effect.promise(() => import("../checks/check-view-interfaces.ts"));
    const { rankViews } = yield* Effect.promise(() => import("../../scripts/claims.ts"));
    const viewRank = rankViews((yield* checkViewInterfaces()).edges);
    for (const id of ready.builds) {
      let found: { readonly path: string; readonly text: string } | undefined;
      for (const dir of BUILD_DIRS) {
        const shown = yield* run(root, "git", ["show", `${head}:${dir}/${id}.json`]);
        if (shown.status === 0) { found = { path: `${dir}/${id}.json`, text: shown.stdout }; break; }
      }
      if (found === undefined) return yield* new CannotRun({ message: `the record of ${id} is not at ${head}` });
      const record = yield* read(BuildRecord, found.path, found.text);
      const planLine = (yield* run(root, "git", ["cat-file", "-e", `${base}:${FIVE_STEP}/${record.five_step}.json`])).status === 0;
      const first = (yield* out(root, "git", ["log", "--diff-filter=A", "--format=%cI", head, "--", found.path])).trim().split("\n").at(-1) ?? "";
      const repo = arg("--repo") ?? (/github\.com[/:]([^/]+\/[^/]+?)(?:\.git)?\/?$/.exec((yield* out(root, "git", ["remote", "get-url", "origin"])).trim())?.[1] ?? "");
      const github = pr === undefined ? null : yield* onGitHub(root, repo, Number(pr), id);
      const facts = factsOf({ record, planLine, readiness: ready.state, firstRecorded: first === "" ? null : first, rank: rankOf(record.realizes, viewRank), github });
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
