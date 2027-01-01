// The build kit's testing phase from the command line (EE-359).
//
//   node packages/daedalus/src/testing/cli.ts canary [--root <dir>]
//   node packages/daedalus/src/testing/cli.ts health [--root <dir>] [--repo <owner/name> --run <url>]
//   node packages/daedalus/src/testing/cli.ts told [--root <dir>] --repo <owner/name>
//   node packages/daedalus/src/testing/cli.ts verdict [--root <dir>]
//   node packages/daedalus/src/testing/cli.ts due --event <schedule|workflow_dispatch|push> [--before <n> --after <n>]
//
// canary runs every case of this kit's corpus against the checkout at --root (default: the working folder), but those
// kept for the run over every model, and checks
// the corpus covers the tree; it exits 1 when a case does not reach its verdict or a gap is found. health does the same
// and, given --repo, opens, comments on or closes one issue per check (label daedalus-health) and then does what told does.
// told says where each build that landed in the last two days stands and when it got there (EE-796), and
// how many of the last 50 merged pull requests were right the first time (EE-505). It reports, and its
// answer changes no verdict. verdict runs this kit's rules about a repository on the checkout at --root and exits 1 when
// one refuses it (last-release.ts, EE-797). due prints due=true or due=false for the workflow. The corpus read is the one beside this
// file, so a released kit runs its own corpus against another checkout.
import { Effect } from "effect";
import { resolve } from "node:path";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { lineOf } from "./case.ts";
import { coverage } from "./coverage.ts";
import { carryOut, openIssues } from "./github.ts";
import { due, issuePlan, type CheckResult, type Trigger } from "./health.ts";
import { lastReleaseSays } from "./last-release.ts";
import { modelConfigs, unspoken } from "./every-model.ts";
import { coverageCorpus, forTheCanary, loadCorpus, readTree, runCorpus } from "./runner.ts";

/** The checkout this kit lives in. */
const KIT = new URL("../../../../", import.meta.url).pathname;
/** What a health run tells and never judges: the title of each telling and the command that prints it. */
const TOLD = [["Where the builds that landed lately stand", "essence-told.ts"], ["How many pull requests were right the first time", "ship/first-pass.ts"]] as const;

const args = process.argv.slice(3);
const arg = (name: string): string | undefined => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const root = resolve(arg("--root") ?? ".");

/** Runs the corpus and coverage, prints one line per case and per gap, and returns the results. */
const runAll = Effect.fn("daedalus.runAll")(function* () {
  const corpus = yield* loadCorpus(KIT);
  // The kit's cases run; coverage is held to the tree's own corpus and baseline, which change with the tree.
  const mine = yield* coverageCorpus(root, corpus);
  const gaps = [...coverage(yield* readTree(root), mine.entries, mine.cases, mine.baseline), ...unspoken(yield* modelConfigs(root), mine.cases)];
  const cases = forTheCanary(corpus.cases), results = yield* runCorpus(root, { ...corpus, cases });
  for (const r of results) console.log(lineOf(r));
  for (const g of gaps) console.log(`FAIL  coverage: ${g.about} ${g.problem}`);
  const missed = results.filter((r) => r.outcome !== "ok").length;
  console.log(`${missed + gaps.length === 0 ? "pass " : "FAIL "} ${results.length} cases on ${root}, ${missed} missed their verdict, ${gaps.length} coverage gaps`);
  if (cases.length < corpus.cases.length) console.log(`note  ${corpus.cases.length - cases.length} cases are kept for the run over every model (check run daedalus:tlc, EE-762)`);
  if (missed + gaps.length > 0) process.exitCode = 1;
  return { corpus, results };
});

const health = Effect.fn("daedalus.health")(function* () {
  const { corpus, results } = yield* runAll();
  const repo = arg("--repo");
  if (repo === undefined) return;
  const byCheck: CheckResult[] = corpus.entries.map((e) => ({
    check: e.id,
    outcomes: results.filter((r) => r.case.check === e.id).map((r) => ({ case: r.case.id, outcome: r.outcome, text: r.observed.why === undefined ? r.observed.text : `${r.observed.text}\n${r.observed.why}` })),
  }));
  const actions = issuePlan(byCheck, yield* openIssues(repo), arg("--run") ?? "a health run");
  yield* carryOut(repo, actions);
  for (const a of actions) console.log(`issue ${a.kind} ${a.check}${a.kind === "open" ? "" : ` #${a.number}`}`);
  process.exitCode = 0;
  if (results.some((r) => r.outcome !== "ok")) process.exitCode = 1;
});

const trigger = (): Trigger | undefined => {
  const event = arg("--event");
  if (event === "schedule") return { kind: "schedule" };
  if (event === "workflow_dispatch") return { kind: "manual" };
  const before = Number(arg("--before"));
  const after = Number(arg("--after"));
  return event === "push" && Number.isInteger(before) && Number.isInteger(after) ? { kind: "push", before, after } : undefined;
};

const main = Effect.gen(function* () {
  const command = process.argv[2];
  if (command === "canary") return yield* runAll();
  // Where the builds that landed lately stand, told and never judged (EE-796): after a health run on GitHub, or by itself.
  const repo = arg("--repo");
  if (command === "health") yield* health();
  if (command === "told" && repo === undefined) return yield* new CannotRun({ message: "told needs --repo <owner/name>" });
  if (repo !== undefined && (command === "health" || command === "told")) {
    for (const [title, script] of TOLD) {
      const told = yield* runProcess({ feature: "told", command: process.execPath, args: [`${KIT}packages/daedalus/scripts/${script}`, "--root", root, "--repo", repo], cwd: root })
        .pipe(Effect.catch((e) => Effect.succeed({ status: 1, stdout: "", stderr: e.message })));
      console.log(told.status === 0 ? told.stdout.trimEnd() : `${title}\nnot known: ${told.stderr.trim()}`);
    }
  }
  if (command === "health" || command === "told") return;
  if (command === "verdict") {
    const { ran, release, findings } = yield* lastReleaseSays(root);
    for (const f of findings) console.log(`FAIL  ${f}`);
    console.log(`${findings.length === 0 ? "pass" : "FAIL"}  the kit at ${release} ran ${ran} rules on ${root}, ${findings.length} finding(s)`);
    if (findings.length > 0) process.exitCode = 1;
    return;
  }
  if (command === "due") {
    const t = trigger();
    if (t === undefined) return yield* new CannotRun({ message: "due needs --event schedule, workflow_dispatch, or push with --before and --after" });
    return console.log(`due=${due(t)}`);
  }
  return yield* new CannotRun({ message: "usage: cli.ts canary|health|told|verdict|due (see the header of packages/daedalus/src/testing/cli.ts)" });
});

if (import.meta.url === startedAs()) await runMain(main);
