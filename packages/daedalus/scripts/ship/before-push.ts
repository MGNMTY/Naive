// The one command that has to pass before a pull request goes up (EE-763). It runs the quick check and the gates of the
// preflight and the documents, and asks for a reader who follows the verifier's instructions. Then it pushes.
//
//   node packages/daedalus/scripts/ship/before-push.ts --body <file>   the file holds the pull request's text
//
// Run it again after each thing it asks for; it goes on where it was. It ends in one of four ways:
//   exit 1  something is wrong, or a gate got no answer and says so. Everything is named at once, and nothing went up.
//   exit 2  it could not run: GitHub or git did not answer the command itself, or a file cannot be read. No commit went up; run it again.
//   exit 3  the gates passed and a reader has to read the change. It names the file that says what to do. The reader is a
//           fresh agent that wrote none of the change: this command starts no model and holds no key.
//   exit 0  it passed and went up. An open pull request got its new text first, because the verifier reads the text at the push.
//
// Git runs `guard` before every push (hooks/pre-push), and it refuses one to a ready pull request that did not pass. A
// draft, or a branch with no pull request, may hold unfinished work: GitHub's suite, documents check and verifier skip those.
// `install` points git at the hook, and npm runs it on every install.
//
// It takes nothing from GitHub's own checks, and it writes one thing there, the text of the pull request. The verifier's
// instructions, the shape of its answer and the rule that decides on it are read from main, where GitHub reads them.
// What it does not stop: a pull request opened ready, or marked ready by hand, on a head that never passed.
// The order of events is modeled in docs/master/daedalus/models/before-push.

import { createHash } from "node:crypto";
import { join, resolve } from "node:path";
import { Clock, Effect, Schema } from "effect";
import { CannotRun, Refused } from "../../../effect-base/src/errors.ts";
import { Files, readJson, writeJson } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { buildIdOf } from "../../src/builds.ts";
import { repoAt } from "../catch-up.ts";
import { gateFor } from "../ci-paths.ts";
import { repoOf } from "../claims.ts";
import { failedLines } from "../failed-lines.ts";
import { repository } from "../../src/where.ts";

const SHIP = "packages/daedalus/scripts/ship";
const SELF = `${SHIP}/before-push.ts`;
const MAIN = "origin/main";
const AGENT = ".github/workflows/verifier-agent.yml";
/** How long a pass holds. Another pull request can open at any moment and ask for an answer. */
export const LASTS_MINUTES = 30;
/** A repair is small up to this many files and lines, added and taken out together, since the last full run (EE-779). */
const SMALL = { files: 10, lines: 200 };
/** What checks others: a script whose name begins with `check-` or `lint-`, the scripts that choose or run the steps, a workflow, and a configuration of the packages, the compiler or Lean. A test of those is not one. */
const SHARED = /^(test\.ts|scripts\/.+\.ts|packages\/daedalus\/scripts\/.+\.(ts|sh)|packages\/(daedalus|naive)\/src\/checks\/.+\.ts|packages\/daedalus\/src\/testing\/.+\.ts|\.github\/.+)$|(^|\/)(check|lint)-[^/]+\.(ts|mjs)$|(^|\/)eslint\.config\.\w+$|(^|\/)((package(-lock)?|tsconfig[^/]*|lake-manifest)\.json|lakefile\.toml|lean-toolchain)$/;
/** A step the change reaches only through what it reads runs here when it takes at most this long. GitHub runs the others. */
const SHORT_SECONDS = 30;

/** The change, as the gates need it. `builds` are the build records it adds. */
export interface Change {
  readonly root: string; readonly repo: string;
  /** The branch it asks to join, as origin holds it: main, or the pull request below it in a stack. */
  readonly base: string;
  readonly head: string; readonly branch: string;
  /** The file that holds the pull request's text. */
  readonly body: string;
  /** Its open pull request, or null while it has none. */
  readonly pr: number | null;
  readonly docsOnly: boolean; readonly openBuild: boolean; readonly hold?: boolean; readonly builds: readonly string[];
  /** The files repaired since the branch passed a full run, or null when this run is a full one (EE-779). */
  readonly since?: readonly string[] | null;
}

/** One gate: the required check on GitHub that it stands for, and its command, or null when the change does not owe it. */
export interface Gate {
  readonly name: string;
  readonly settles: "test" | "preflight" | "docs-required";
  /** It reads GitHub, or it is what judges the text, so an earlier pass says nothing: it runs every time. */
  readonly live: boolean;
  /** Its pass holds only while main stands where it stood. */
  readonly againstMain?: boolean;
  /** The verifier reads what it printed under this name. */
  readonly evidence?: string;
  readonly command: (_c: Change) => readonly string[] | null;
}

export type Outcome =
  | { readonly state: "refused"; readonly by: "tree" | "gates" | "reader"; readonly why: readonly string[] }
  | { readonly state: "needs a reader"; readonly prompt: string; readonly answer: string }
  | { readonly state: "up"; readonly head: string };

const node = (...args: string[]): readonly string[] => ["node", ...args];
const range = (c: Change): string[] => ["--base", c.base, "--head", c.head];
const draft = (c: Change): string[] => [c.pr === null ? "new" : String(c.pr), "--body", c.body, "--head", c.head, "--base", c.base, "--repo", c.repo];
const docsJob = (name: string, ...args: string[]): Gate => ({ name, settles: "test", live: false, command: (c) => (c.docsOnly ? node(...args) : null) });
// Every build record the change adds goes through a claim that writes nothing. The loop's words are its arguments, never shell text.
const CLAIMABLE = 'script=$1 branch=$2 dry=$3; shift 3; for b in "$@"; do node "$script" take "$b" --agent ci:preflight --branch "$branch" "$dry" || exit 1; done';

/** What GitHub runs on a ready pull request. before-push-test.ts holds this list to the workflows. */
export const GATES: readonly Gate[] = [
  { name: "the build is ready", settles: "preflight", live: false, againstMain: true, evidence: "preflight", command: (c) => node("packages/daedalus/scripts/preflight.ts", ...range(c)) },
  { name: "sentences taken out of a view", settles: "preflight", live: true, command: (c) => node("packages/daedalus/scripts/preflight.ts", "--lost-sentences", ...draft(c)) },
  { name: "no new open question and no new not-built line", settles: "preflight", live: false, againstMain: true, command: (c) => node("packages/daedalus/src/checks/check-only-shrinks.ts", ...range(c)) },
  { name: "lists that only shrink", settles: "preflight", live: false, againstMain: true, command: (c) => node("packages/daedalus/scripts/preflight-baselines.ts", ...range(c)) },
  { name: "the open build's claim", settles: "preflight", live: true, command: (c) => (c.openBuild ? node("packages/daedalus/scripts/preflight.ts", ...range(c), "--claims", ...(c.hold === true ? ["--hold"] : [])) : null) },
  { name: "the open build can be claimed", settles: "preflight", live: true,
    command: (c) => (c.openBuild && c.builds.length > 0 ? ["bash", "-c", CLAIMABLE, "_", "packages/daedalus/scripts/claims.ts", c.branch, "--dry-run", ...c.builds] : null) },
  { name: "decision ids", settles: "preflight", live: true, command: (c) => node("packages/daedalus/scripts/decisions-ids.ts", "--check", ...range(c), ...(c.pr === null ? [] : ["--pr", String(c.pr)]), "--repo", c.repo) },
  { name: "the roadmap's plan", settles: "preflight", live: false, againstMain: true, command: (c) => node("packages/daedalus/scripts/roadmap-state.ts", "--check-plan", ...range(c)) },
  { name: "documents beside the code", settles: "docs-required", live: true, command: (c) => node(SELF, "docs-required", "--body", c.body, "--base", c.base) },
  { name: "the quick check", settles: "test", live: false, evidence: "quick-check", command: (c) => node("packages/daedalus/scripts/quick-check.ts", "--base", c.base, "--body", c.body, ...(c.since ? ["--among", ...c.since] : [])) },
  { name: "short steps that read what changed", settles: "test", live: false, command: (c) => (c.docsOnly || c.since ? null : node(SELF, "also-read", "--base", c.base)) },
  // The script reads which files changed, and passes at once when none is a file Lean's build reads.
  { name: "the Lean proofs", settles: "test", live: false, command: (c) => node("packages/daedalus/scripts/lean-proofs.ts", "--base", c.base) },
  { name: "what is not built has an owner", settles: "test", live: false, evidence: "not-built", command: () => node("packages/daedalus/src/checks/check-not-built.ts") },
  { name: "what the documents claim", settles: "test", live: false, evidence: "docs-claims", command: () => node("packages/daedalus/src/checks/check-docs-claims.ts") },
  docsJob("which files are documents", "packages/daedalus/scripts/ci-paths-test.ts"),
  docsJob("the decision files", "packages/daedalus/scripts/decisions.ts", "--check"),
  docsJob("context budgets", "packages/daedalus/src/checks/check-context-budgets.ts"),
  docsJob("the kit's manifest", "packages/daedalus/src/checks/check-config-manifest.ts"),
  docsJob("generated blocks", "packages/daedalus/src/checks/check-generated-blocks.ts"),
  docsJob("AGENTS.md holds one sentence a line", "packages/daedalus/scripts/md-reflow.ts", "--check", "AGENTS.md"),
];

/** The name a pass of this gate is kept under for one commit, or null when none is kept. Pure. */
export const keptAs = (gate: Gate, main: string): string | null => (gate.live ? null : gate.againstMain === true ? `${gate.name}, main at ${main}` : gate.name);

/** What passed: the commit, the hash of the pull request's text, and when. */
const Pass = Schema.Struct({ head: Schema.String, text: Schema.String, at: Schema.String });
export type Pass = typeof Pass.Type;

const sha = (text: string): string => createHash("sha256").update(text).digest("hex");
const lines = (text: string): string[] => text.split("\n").filter(Boolean);

/** The closing lines that say Claude Code made a text, at its end only. They can come back added, gone or swapped (RETURNED in `before-push-steps-test.ts`). */
const FOOTER = /(^|\n)---\n_Generated by \[Claude Code\]\(https:\/\/claude\.ai\/code\)_$/;
const ROBOT = /(^|\n\n)🤖 Generated with \[Claude Code\]\(https:\/\/claude\.com\/claude-code\)(\n\nhttps:\/\/claude\.ai\/code\/\w+)?$/;
/** The hash of a pull request's text. How its lines end, how many blank lines stand together and those closing lines make no other text. Pure. */
export const textHash = (text: string): string => sha(text.replaceAll("\r\n", "\n").trim().replace(FOOTER, "").trimEnd().replace(/\n{3,}/g, "\n\n").replace(ROBOT, "$2").trim());

/** Whether git may push `head` to a branch with this pull request. Pure. */
export function mayGoUp({ head, pass, pull, now }: { readonly head: string; readonly pass: Pass | null; readonly pull: { readonly draft: boolean; readonly body: string } | null; readonly now: string }): { readonly ok: boolean; readonly why: string } {
  if (pull === null) return { ok: true, why: "it has no pull request yet" };
  if (pull.draft) return { ok: true, why: "its pull request is a draft" };
  if (pass === null || pass.head !== head) return { ok: false, why: "this commit has not passed" };
  if (pass.text !== textHash(pull.body)) return { ok: false, why: "the text on GitHub is not the one that passed" };
  if (Date.parse(now) - Date.parse(pass.at) > LASTS_MINUTES * 60_000) return { ok: false, why: `it passed more than ${LASTS_MINUTES} minutes ago, and another pull request may have opened since` };
  return { ok: true, why: "it passed" };
}

/** The shell of the documents check, from its workflow, with what GitHub fills in filled in. Throws Refused when something is left. Pure. */
export function docsRequiredShell(yaml: string, base = "main"): string {
  const all = yaml.split("\n"), at = all.findIndex((l) => /^\s*(- )?run: \|\s*$/.test(l));
  const deep = (l: string): number => l.length - l.trimStart().length;
  const own = deep(all[at + 1] ?? "");
  const rest = all.slice(at + 1), end = rest.findIndex((l) => l.trim() !== "" && deep(l) < own);
  const shell = rest.slice(0, end < 0 ? undefined : end).map((l) => l.slice(own)).join("\n")
    .replaceAll("${{ github.event_name }}", "pull_request").replaceAll("${{ github.base_ref }}", base);
  if (at < 0 || shell.includes("${{")) throw new Refused({ rule: "docs-required", message: `the documents check has a step this command cannot run: ${/\$\{\{.*?\}\}/.exec(shell)?.[0] ?? "no shell"}`, hint: `teach docsRequiredShell in ${SELF} what GitHub fills in there` });
  return shell;
}

const run = Effect.fn("beforePush.run")(function* (root: string, argv: readonly string[], more: { readonly input?: string; readonly env?: Readonly<Record<string, string>> } = {}) {
  const [command = "", ...args] = argv;
  return yield* runProcess({ feature: "before push", command, args, cwd: root, ...more });
});
/** What a command printed, or CannotRun when it failed. */
const ask = Effect.fn("beforePush.ask")(function* (root: string, argv: readonly string[], input?: string) {
  const r = yield* run(root, argv, input === undefined ? {} : { input });
  if (r.status !== 0) return yield* new CannotRun({ message: `${argv.join(" ").slice(0, 200)}: ${r.stderr.trim() || r.stdout.trim()}` });
  return r.stdout.trim();
});
const git = (root: string, ...args: string[]) => ask(root, ["git", ...args]);
const onMain = (root: string, path: string) => git(root, "show", `${MAIN}:${path}`);

const Pull = Schema.Struct({ number: Schema.Number, base: Schema.String, draft: Schema.Boolean, body: Schema.String, labels: Schema.Array(Schema.String) });
/** The open pull request of a branch, or null. */
const pullOf = Effect.fn("beforePush.pullOf")(function* (root: string, repo: string, branch: string) {
  const text = yield* ask(root, ["gh", "api", `repos/${repo}/pulls?state=open&head=${repo.split("/")[0]}:${encodeURIComponent(branch)}`, "--jq", '.[0] // empty | {number, base: .base.ref, draft, body: (.body // ""), labels: [.labels[].name]}']);
  if (text === "") return null;
  return yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Pull))(text).pipe(Effect.mapError((e) => new CannotRun({ message: `gh api pulls did not answer a pull request: ${e.message}` })));
});

/** The folder this checkout keeps its passes in, inside git's own, so nothing of it is ever committed. */
const keptIn = Effect.fn("beforePush.keptIn")(function* (root: string) {
  return resolve(root, yield* git(root, "rev-parse", "--git-path", "daedalus/before-push"));
});

/** Why the checkout cannot go up as it is. `joined` is false when its base has to be in the branch, and true once it was for this commit. */
const treeProblems = Effect.fn("beforePush.treeProblems")(function* (root: string, base: string, joined: boolean) {
  const dirty = lines(yield* git(root, "status", "--porcelain"));
  if (dirty.length > 0) return ["work that is not committed would pass here and not go up:", ...dirty.map((l) => `  ${l.trim()}`)];
  if (!joined && (yield* run(root, ["git", "merge-base", "--is-ancestor", base, "HEAD"])).status !== 0) {
    return [`GitHub tests this branch joined to today's ${base.slice("origin/".length)}, and it does not hold it. Join it first: git merge ${base}, or git rebase ${base} before the branch's first push`];
  }
  // A conflict settled by committing it whole passes every check that does not read the file it sits in.
  const marks = lines((yield* run(root, ["git", "diff", "--check", `${base}...HEAD`])).stdout).filter((l) => l.includes("leftover conflict marker"));
  if (marks.length > 0) return ["the branch holds the marks of a conflict that was never settled:", ...marks.map((l) => `  ${l}`)];
  const merge = yield* run(root, ["git", "merge-tree", "--write-tree", "--name-only", "--no-messages", base, "HEAD"]);
  if (merge.status === 1) return [`${base.slice("origin/".length)} has moved into a conflict with this branch. Join it: git merge ${base}, or git rebase ${base} before the branch's first push`, ...lines(merge.stdout).slice(1).map((f) => `  ${f}`)];
  if (merge.status !== 0) return yield* new CannotRun({ message: `git merge-tree: ${merge.stderr.trim()}` });
  return [];
});

/** The rule by which the workflow turns the verifier's answer into a word, and the shape of that answer. */
const verdictRule = Effect.fn("beforePush.verdictRule")(function* (root: string) {
  const yaml = yield* onMain(root, AGENT);
  const rule = /word=\$\(printf '%s' "\$\{OUT:-\}" \| jq -r '([^']+)'/.exec(yaml)?.[1], shape = /--json-schema '([^']+)'/.exec(yaml)?.[1];
  if (rule === undefined || shape === undefined) return yield* new CannotRun({ message: `${AGENT} on main holds no ${rule === undefined ? "verdict rule" : "answer shape"} this command can find` });
  return { rule, shape };
});

/** What is said of an answer that covers nothing. */
const NO_READING = ["the reader gave no answer the verifier's rule can read", "the reader checked nothing"];
/** What a reader found wrong, in the words the workflow would post. Empty when the change passes. */
const readerProblems = Effect.fn("beforePush.readerProblems")(function* (root: string, base: string, answer: string) {
  const { rule } = yield* verdictRule(root);
  const judged = yield* run(root, ["jq", "-r", rule], { input: answer });
  const word = judged.status === 0 ? judged.stdout.trim() : "";
  if (word === "") return NO_READING.slice(0, 1);
  if (word === "FAIL") {
    const why = yield* ask(root, ["jq", "-r", '(.defects[] | "Defect, \\(.where): \\(.problem)"), (.unsettled[] | select(.settled_by as $by | ["test", "docs-required", "preflight"] | index($by) | not) | "Nothing settles: \\(.claim) Needs: \\(.needs)")'], answer);
    return why === "" ? NO_READING.slice(1) : lines(why);
  }
  // main's script reads the answer from OUT, as the workflow gives it.
  const left = yield* run(root, ["bash", "-s", base, "HEAD", word], { input: yield* onMain(root, `${SHIP}/quotes-left.sh`), env: { OUT: answer } });
  if (left.status !== 0 || left.stderr.trim() !== "") return yield* new CannotRun({ message: `${SHIP}/quotes-left.sh: ${left.stderr.trim() || left.stdout.trim()}` });
  if (lines(left.stdout)[0] !== "FAIL") return [];
  return ["words are quoted outside a decision record this change adds or edits, where nothing compares them:", ...lines(yield* ask(root, ["jq", "-r", '.quoted[] | "  \\(.record) quotes \\(.message)"'], answer))];
});

/** The last reading of a branch: the commit and the text it covered, main's instructions it followed, and what it found wrong. */
const Reading = Schema.Struct({ head: Schema.String, base: Schema.String, instructions: Schema.String, text: Schema.String, wrong: Schema.Array(Schema.String) });
const readingAt = (kept: string, branch: string): string => join(kept, `last-reading-${sha(branch).slice(0, 16)}.json`);

/** What a reading has to cover when an earlier one covered the rest, or nothing when it has to be full: the first of a branch, a rewritten branch, another base, or other instructions. */
const sinceLastReading = Effect.fn("beforePush.sinceLastReading")(function* (c: Change, kept: string, text: string, instructions: string, evidence: string) {
  const fs = yield* Files, last = yield* readJson(readingAt(kept, c.branch)).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Reading)), Effect.orElseSucceed(() => null));
  if (last === null || last.base !== c.base || last.instructions !== sha(instructions)) return [];
  if ((yield* run(c.root, ["git", "merge-base", "--is-ancestor", last.head, "HEAD"])).status !== 0) return [];
  const before = join(evidence, "last-text.md"), now = join(evidence, "pull-request-body.md");
  yield* fs.writeText(before, last.text); yield* fs.writeText(now, text);
  const words = yield* run(c.root, ["git", "diff", "--no-index", before, now]);
  if (words.status !== 0 && words.status !== 1) return yield* new CannotRun({ message: `git diff --no-index: ${words.stderr.trim()}` });
  // The branch's own commits, with what a join of main settled by hand. What main itself brought is not this change.
  yield* fs.writeText(join(evidence, "since-last-reading.diff"), `${yield* git(c.root, "log", "-p", "--remerge-diff", "--format=%h %s", `${last.head}..HEAD`, "--not", c.base)}\n${words.stdout}`);
  yield* fs.writeText(join(evidence, "last-findings.txt"), `${last.wrong.join("\n") || "It found nothing wrong."}\n`);
  return ["", `An earlier reading covered this change up to ${last.head}. This one covers only three things, and the rest of the change was read:`,
    `- what changed since, in the commits and in the text: ${evidence}/since-last-reading.diff`,
    "- every statement, in the change or in the text, that rests on what changed",
    `- whether each finding of that reading is repaired: ${evidence}/last-findings.txt`,
    "A finding is repaired when the fault is gone from what it names, or when the evidence shows there was none. Words that explain a fault, that admit nothing shows a claim, or that write down a result nobody can check here repair nothing while the claim still stands: report it again, as a defect or as unsettled. A limit the change now states is a repair when nothing else in the change claims the same thing. A fault in a commit that is already on GitHub is not reported again, because a pushed commit is not written again.",
    "Judge those by the instructions above, every one of them. Report a fault you meet elsewhere too."];
});

/** The last full run every gate of which passed: the commit, and the branch it asked to join. */
const FullRun = Schema.Struct({ head: Schema.String, base: Schema.String });
const fullRunAt = (kept: string, branch: string): string => join(kept, `full-run-${sha(branch).slice(0, 16)}.json`);

/** Whether a repair of these files is small enough for a repeat. `lines` counts the lines added and taken out of each, and is NaN for a file that has none. A script `testTs` names, the text of test.ts, is a check when it is no test. Pure. */
export const isSmall = (files: ReadonlyMap<string, number>, testTs: string): boolean =>
  files.size <= SMALL.files && [...files.values()].reduce((a, b) => a + b, 0) <= SMALL.lines && ![...files.keys()].some((f) => (SHARED.test(f) || testTs.includes(`"${f}"`)) && !f.endsWith("-test.ts"));

/** The files the branch's own commits changed since its last full run, or null when it owes a full one: none passed, another base, a branch written again, a join that clashed, or a repair that is not small. */
const sinceFullRun = Effect.fn("beforePush.sinceFullRun")(function* (root: string, kept: string, branch: string, base: string) {
  const last = yield* readJson(fullRunAt(kept, branch)).pipe(Effect.flatMap(Schema.decodeUnknownEffect(FullRun)), Effect.orElseSucceed(() => null));
  // On the commit of the full run itself, what passed is kept, and this is the same run going on.
  if (last === null || last.head === (yield* git(root, "rev-parse", "HEAD")) || last.base !== base || (yield* run(root, ["git", "merge-base", "--is-ancestor", last.head, "HEAD"])).status !== 0) return null;
  // Each commit starts with its parents. What main itself brought is not this change.
  const commits = (yield* git(root, "log", "--numstat", "--remerge-diff", "--no-renames", "--format=%x01%P", `${last.head}..HEAD`, "--not", base)).split("\u0001").slice(1).map(lines);
  const files = new Map<string, number>();
  for (const [parents = "", ...stats] of commits) {
    const own = stats.map((l) => l.split("\t")).filter((l) => l.length === 3);
    // A join counts as clean when git makes it of the two sides without a clash and nothing in it was changed by hand.
    if (parents.includes(" ") && (own.length > 0 || (yield* run(root, ["git", "merge-tree", "--write-tree", "--no-messages", ...parents.split(" ")])).status !== 0)) return null;
    for (const [added, gone, file = ""] of own) files.set(file, (files.get(file) ?? 0) + Number(added) + Number(gone));
  }
  return isSmall(files, (yield* run(root, ["git", "show", "HEAD:test.ts"])).stdout) ? [...files.keys()].sort() : null;
});

/** Writes what the verifier on GitHub would be given, and the file that tells a reader what to do. */
const askReader = Effect.fn("beforePush.askReader")(function* (c: Change, kept: string, text: string, prompt: string, answer: string) {
  const fs = yield* Files;
  const evidence = join(kept, "evidence", c.head), from = yield* git(c.root, "merge-base", c.base, "HEAD");
  const [log, diff, history] = yield* Effect.all([
    git(c.root, "log", "--format=%h %an <%ae>%n%B", `${from}..HEAD`),
    git(c.root, "diff", `${from}...HEAD`),
    Effect.flatMap(onMain(c.root, `${SHIP}/builds-history.sh`), (script) => run(c.root, ["bash", "-s", from, c.head], { input: script, env: { GITHUB_REPOSITORY: c.repo } })),
  ], { concurrency: 3 });
  yield* fs.writeText(join(evidence, "commits.txt"), `${log}\nexit 0\n`);
  yield* fs.writeText(join(evidence, "change.diff"), `${diff}\n`);
  yield* fs.writeText(join(evidence, "builds-history.txt"), history.stdout);
  yield* fs.writeText(join(evidence, "pull-request-body.md"), text);
  const { shape } = yield* verdictRule(c.root);
  const asMain = yield* onMain(c.root, `${SHIP}/verifier.md`), instructions = asMain.replaceAll(".verifier-evidence/", `${evidence}/`);
  yield* fs.writeText(prompt, [
    `You are the independent verifier for ${c.pr === null ? `the branch ${c.branch}` : `pull request #${c.pr}`} in ${c.repo}, head ${c.head}, checked out at ${c.root}.`,
    instructions, ...(yield* sinceLastReading(c, kept, text, asMain, evidence)), "",
    `Your structured output is one JSON object of the shape below. Write it to ${answer}, and write nothing else anywhere.`,
    "Use only file reading, searching, and git diff, log, show, status and ls-files, as the verifier on GitHub does.", "", shape, ""].join("\n"));
});

/** Runs the gates, asks for a reader, and pushes what passed. Run it again after each thing it asks for. */
export const beforePush = Effect.fn("beforePush")(function* (root: string, { body }: { readonly body: string }, gates: readonly Gate[] = GATES) {
  const fs = yield* Files;
  const text = yield* fs.readText(resolve(body)).pipe(Effect.mapError((e) => new CannotRun({ message: `${body}: ${e.message}` })));
  const branch = yield* git(root, "branch", "--show-current");
  if (branch === "" || branch === "main") return yield* new Refused({ rule: "branch", message: branch === "" ? "no branch is checked out" : "nothing is pushed to main", hint: "check out the pull request's branch" });
  const repo = yield* repoAt(root, undefined), pull = yield* pullOf(root, repo, branch), base = `origin/${pull?.base ?? "main"}`;
  yield* git(root, "fetch", "-q", "origin", ...new Set([MAIN, base].map((b) => b.replace("origin/", "")).map((b) => `+refs/heads/${b}:refs/remotes/origin/${b}`)));
  const head = yield* git(root, "rev-parse", "HEAD"), kept = yield* keptIn(root);
  // Which gates passed for this commit. The quick check is given the text for the lost sentences, and a live gate asks for
  // those too, so a new text alone does not start the slow ones again. A failure is not kept: it may have been the machine.
  const checksAt = join(kept, `${head}.json`);
  const passedBefore = yield* readJson(checksAt).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Schema.Array(Schema.String))), Effect.orElseSucceed((): readonly string[] => []));
  const tree = yield* treeProblems(root, base, passedBefore.length > 0);
  if (tree.length > 0) return { state: "refused", by: "tree", why: tree } satisfies Outcome;

  const names = (filter: string) => git(root, "diff", "--name-only", "--no-renames", `--diff-filter=${filter}`, `${base}...HEAD`).pipe(Effect.map(lines));
  const changed = yield* names("ACDMRT"), labels = pull?.labels ?? [];
  // Who put the docs-only label on, as the workflow asks: the bot's says nothing once a file is code.
  const actor = pull === null || !labels.includes("docs-only") ? "" : lines(yield* ask(root, ["gh", "api", "--paginate", `repos/${repo}/issues/${pull.number}/events`, "--jq", '.[] | select(.event=="labeled" and .label.name=="docs-only") | .actor.login'])).at(-1) ?? "";
  const change: Change = {
    root, repo, base, head, branch, body: resolve(body), pr: pull?.number ?? null, openBuild: labels.includes("open-build"), hold: labels.includes("hold"),
    docsOnly: gateFor(changed, labels, actor).docsOnly, builds: (yield* names("A")).flatMap((p) => buildIdOf(p) ?? []),
    since: yield* sinceFullRun(root, kept, branch, base),
  };
  // One folder for each commit, so a reader never gets what a gate said of another.
  const evidence = join(kept, "evidence", head), main = yield* git(root, "rev-parse", base);
  // What a repeat narrowed is kept under a name of its own, so it never counts in a full run of the same commit.
  const name = (g: Gate): string | null => {
    const as = keptAs(g, main), narrowed = change.since !== null && JSON.stringify(g.command(change)) !== JSON.stringify(g.command({ ...change, since: null }));
    return as !== null && narrowed ? `${as}, on ${change.since?.join(" ")}` : as;
  };
  const results = yield* Effect.forEach(gates.filter((g) => !passedBefore.includes(name(g) ?? "")), Effect.fnUntraced(function* (g: Gate) {
    const argv = g.command(change);
    if (argv === null) return { gate: g, ok: true, owed: false, said: "" };
    const r = yield* run(root, argv), said = `${r.stdout}${r.stderr}`.trim();
    if (g.evidence !== undefined) yield* fs.writeText(join(evidence, `${g.evidence}.txt`), `$ ${argv.join(" ")}\n${said}\nexit ${r.status}\n`);
    return { gate: g, ok: r.status === 0, owed: true, said };
  }), { concurrency: 4 });
  yield* writeJson(checksAt, [...new Set([...passedBefore, ...results.flatMap((r) => (r.ok && r.owed ? name(r.gate) ?? [] : []))])]);
  const red = results.filter((r) => !r.ok);
  if (red.length > 0) return { state: "refused", by: "gates", why: red.map((r) => `${r.gate.name} (${r.gate.settles} on GitHub)\n${failedLines(r.said, 100).map((l) => `  ${l}`).join("\n")}`) } satisfies Outcome;

  if (change.since === null) yield* writeJson(fullRunAt(kept, branch), { head, base } satisfies typeof FullRun.Type);

  // The reader's answer holds while what they read stays the same: the change, its own commit messages, the text and main's instructions.
  const patch = yield* ask(root, ["bash", "-c", 'git diff "$1...HEAD" | git patch-id --stable', "_", base]);
  const read = sha([patch.split(" ")[0], yield* git(root, "log", "--no-merges", "--format=%B", `${base}..HEAD`), textHash(text), yield* onMain(root, `${SHIP}/verifier.md`)].join("\0")).slice(0, 16);
  const prompt = join(kept, `reader-${read}.md`), answer = join(kept, `answer-${read}.json`);
  if (!(yield* fs.exists(answer))) {
    yield* askReader(change, kept, text, prompt, answer);
    return { state: "needs a reader", prompt, answer } satisfies Outcome;
  }
  const wrong = yield* readerProblems(root, base, yield* fs.readText(answer));
  if (!wrong.some((w) => NO_READING.includes(w))) yield* writeJson(readingAt(kept, branch), { head, base, instructions: sha(yield* onMain(root, `${SHIP}/verifier.md`)), text, wrong } satisfies typeof Reading.Type);
  if (wrong.length > 0) return { state: "refused", by: "reader", why: wrong } satisfies Outcome;

  yield* writeJson(join(kept, `pass-${head}.json`), { head, text: textHash(text), at: new Date(yield* Clock.currentTimeMillis).toISOString() } satisfies Pass);
  if (pull !== null && textHash(pull.body) !== textHash(text)) yield* ask(root, ["gh", "api", "-X", "PATCH", `repos/${repo}/pulls/${pull.number}`, "-F", `body=@${resolve(body)}`, "--silent"]);
  yield* git(root, "push", "-q", "-u", "origin", `HEAD:refs/heads/${branch}`);
  return { state: "up", head } satisfies Outcome;
});

/** Git's own question before a push: which of these refs may not go up, and why. */
const guard = Effect.fn("beforePush.guard")(function* (root: string, remote: string, refs: string) {
  const fs = yield* Files;
  const named = yield* run(root, ["git", "config", "--get", `remote.${remote}.url`]);
  const repo = repoOf(named.status === 0 ? named.stdout : remote);
  if (repo === null) return [];
  const now = new Date(yield* Clock.currentTimeMillis).toISOString(), kept = yield* keptIn(root);
  const found = yield* Effect.forEach(lines(refs), Effect.fnUntraced(function* (line: string) {
    const [, head = "", to = ""] = line.split(" ");
    if (!to.startsWith("refs/heads/") || /^0+$/.test(head)) return [];
    const branch = to.slice("refs/heads/".length), pull = yield* pullOf(root, repo, branch), file = join(kept, `pass-${head}.json`);
    const pass = (yield* fs.exists(file)) ? yield* readJson(file).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Pass)), Effect.orElseSucceed(() => null)) : null;
    const may = mayGoUp({ head, pass, pull, now });
    return may.ok ? [] : [`${branch} is pull request #${pull?.number}, which is ready, and ${may.why}`];
  }));
  return found.flat();
});

/** Points git at the hook, for every checkout of this repository. Hooks somebody else set, in git's own folder too, or a folder that is no checkout, are left alone. */
export const installHook = Effect.fn("beforePush.installHook")(function* (root: string) {
  const top = yield* run(root, ["git", "rev-parse", "--show-prefix"]);
  if (top.status !== 0 || top.stdout.trim() !== "") return;
  if ((yield* run(root, ["git", "config", "--get", "core.hooksPath"])).stdout.trim() !== "") return;
  const own = resolve(root, yield* git(root, "rev-parse", "--git-path", "hooks")), fs = yield* Files;
  const theirs = (yield* fs.isDirectory(own)) ? (yield* fs.list(own)).filter((f) => !f.endsWith(".sample")) : [];
  if (theirs.length > 0) return console.error(`before-push: git's hook is not installed, because it would switch off ${theirs.join(", ")} in ${own}`);
  yield* git(root, "config", "core.hooksPath", `${SHIP}/hooks`);
});

const Plan = Schema.fromJsonString(Schema.Struct({ steps: Schema.Array(Schema.String) }));
/** Of GitHub's plan, less what the quick check runs: the steps that read a changed file, or are new, and are short enough to run here, and how many others are left to GitHub. Pure. */
export function shortSteps<S extends readonly [string, ...unknown[]]>(all: readonly S[], planned: ReadonlySet<string>, read: ReadonlySet<string>, named: ReadonlySet<string>, seconds: (_step: S) => number): { readonly run: readonly string[]; readonly left: number } {
  const rest = all.filter(([name]) => (planned.has(name) || read.has(name)) && !named.has(name)), run = rest.filter((s) => read.has(s[0]) && seconds(s) <= SHORT_SECONDS).map(([name]) => name);
  return { run, left: rest.length - run.length };
}
/** The short steps of GitHub's plan that the quick check does not pick by name (EE-504). Exits as `node test.ts` does. */
const alsoRead = Effect.fn("beforePush.alsoRead")(function* (root: string, base: string) {
  const { cheap, steps, stepSeconds } = yield* Effect.promise((): Promise<typeof import("../../../../test.ts")> => import(join(root, "test.ts")));
  const quick = (...more: string[]) => ask(root, node("packages/daedalus/scripts/quick-check.ts", "--base", base, ...more)).pipe(Effect.mapError((e) => new CannotRun({ message: `the quick check's plan: ${e.message}` })));
  // `--plan` holds every step when package.json changes, though the quick check runs only what `--list` prints.
  const listed = (said: string) => new Set(said.split("\n").filter((l) => l.startsWith("  ")).map((l) => (l.startsWith("  eslint on ") ? "eslint (npm run lint)" : l.slice(2))));
  const [plan, read, named] = yield* Effect.all([quick("--reads", "--plan"), quick("--reads", "--list"), quick("--list")], { concurrency: 3 });
  const planned = yield* Schema.decodeUnknownEffect(Plan)(plan).pipe(Effect.mapError((e) => new CannotRun({ message: `the quick check's plan: ${e.message}` })));
  const all = [...cheap, ...steps], before = (yield* run(root, ["git", "show", `${base}:test.ts`])).stdout;
  const added = all.filter(([name]) => !before.includes(name)).map(([name]) => name);
  const short = shortSteps(all, new Set(planned.steps), new Set([...listed(read), ...added]), listed(named), stepSeconds);
  const file = join(yield* keptIn(root), "plan.json");
  yield* writeJson(file, { steps: short.run });
  const r = yield* run(root, node("test.ts", "--plan", file));
  return { ok: r.status === 0, said: `${r.stdout}${r.stderr}`.trim(), left: short.left };
});

if (import.meta.url === startedAs()) {
  const [verb = "", ...args] = process.argv.slice(2);
  const flag = (name: string) => { const all = [verb, ...args], i = all.indexOf(name); return i >= 0 ? all[i + 1] : undefined; };
  const root = flag("--root") ?? repository().replace(/\/$/, "");
  await runMain(Effect.gen(function* () {
    if (verb === "install") return yield* installHook(root);
    if (verb === "guard") {
      const wrong = yield* guard(process.cwd(), args[0] ?? "", args[1] ?? "");
      if (wrong.length === 0) return;
      for (const w of wrong) console.error(`not pushed: ${w}`);
      console.error(`Run it first, and it pushes for you: node ${SELF} --body <file with the pull request's text>`);
      process.exitCode = 1;
      return;
    }
    if (verb === "also-read") {
      const r = yield* alsoRead(root, flag("--base") ?? MAIN);
      console.log(`${r.said}\n${r.left} other steps are left to GitHub`);
      if (!r.ok) process.exitCode = 1;
      return;
    }
    const body = flag("--body");
    if (body === undefined) return yield* new Refused({ rule: "usage", message: "name the file that holds the pull request's text", hint: `node ${SELF} --body <file>` });
    if (verb === "docs-required") {
      const shell = docsRequiredShell(yield* onMain(root, ".github/workflows/docs-required.yml"), (flag("--base") ?? MAIN).replace("origin/", ""));
      const r = yield* run(root, ["bash", "-e", "-c", shell], { env: { BODY: yield* (yield* Files).readText(body) } });
      console.log(`${r.stdout}${r.stderr}`.trim());
      if (r.status !== 0) process.exitCode = 1;
      return;
    }
    const o = yield* beforePush(root, { body });
    if (o.state === "refused") {
      console.log(`Nothing went up. ${{ tree: "The branch is not ready to be checked", gates: "These gates did not pass", reader: "The reader would fail it" }[o.by]}:\n\n${o.why.join("\n\n")}`);
      process.exitCode = 1;
    } else if (o.state === "needs a reader") {
      console.log(`Every gate passed. Nothing went up yet: a reader who wrote none of this has to read it.\nStart a fresh Sonnet agent with these words, then run this command again:\n\n  Read ${o.prompt} and do what it says.`);
      process.exitCode = 3;
    } else console.log(`It passed and is up: ${o.head}. A draft can be marked ready now.`);
  }));
}
