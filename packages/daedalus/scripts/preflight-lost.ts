// The nothing-lost gate (D11, EE-339): a change takes back nothing main holds without saying so. The preflight runs it
// on every pull request and every merge group, docs-only changes included:
//
//   node packages/daedalus/scripts/preflight.ts --base <ref> [--head <ref>] [--proof-head <ref>]
//
// The loss it was built for: the first commit of #1597 sat on top of #1594 and was written from a working tree older
// than #1594, so it deleted EE-523, EE-524 and a five-step entry. Git saw a deletion the branch made, so the pull
// request, the merge group and main all agreed, and no gate read it.
//
//   1. A decision in force is never only deleted. Its file goes when a decision in force at the head names it in
//      `supersedes`. decisions-unsettled.ts holds the decisions that are not in force.
//   2. No change undoes a recent commit of main in silence. Each of the last WINDOW commits of main below the change is
//      applied to the head again. A file that comes back changed, without a conflict, is one whose work the change took
//      out. That fails for plan data (JSON under docs/decisions/ and docs/master/), down to one row, and for any file
//      when all of the commit is gone, which is what an old working tree does. A commit message in the change says it is
//      meant: `Undoes: <sha> <why>`, or the line `git revert` writes. The queue drops the pull request's body, so the
//      body does not count.
//
// Shrink-only lists, the ledger of what is not built and other code are read by the second half of rule 2 alone: a
// row that leaves them is most often work done, and their own checks fail on a row that left too early.
//
// What it does not prove: that a row the change replaced with its own on the same lines was meant to go (the commit does
// not apply cleanly there), or that older plan data was meant to be deleted. An old working tree undoes the newest
// commits first, so a wider window finds no more of them.

import { Effect, Schema } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { runProcess } from "../../effect-base/src/process.ts";
import { type Found } from "../../effect-base/src/findings.ts";

/** How many of main's commits below the change are applied again. */
export const WINDOW = 20;

const DECISION = /^docs\/decisions\/(EE-\d+)\.json$/;
const PLAN = /^docs\/(?:decisions|master)\/.*\.json$/;

/** What a change took from one of main's commits. */
export interface Undone { readonly sha: string; readonly subject: string; readonly paths: readonly string[] }
/** What the gate read: the decisions in force the change deletes with no successor, and the commits it undoes unsaid. */
export interface Lost { readonly decisions: readonly string[]; readonly undone: readonly Undone[] }

const runGit = (root: string, args: readonly string[]) => runProcess({ feature: "nothing-lost", command: "git", args, cwd: root });
const git = Effect.fnUntraced(function* (root: string, args: readonly string[]) {
  const r = yield* runGit(root, args);
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim() || `exit ${r.status}`}` });
  return r.stdout;
});
const names = (listed: string): string[] => listed.split("\0").filter(Boolean);

const Decision = Schema.fromJsonString(Schema.Struct({ status: Schema.String, supersedes: Schema.optional(Schema.Array(Schema.String)) }));
const decisionAt = Effect.fnUntraced(function* (root: string, ref: string, path: string) {
  return yield* Schema.decodeUnknownEffect(Decision)(yield* git(root, ["show", `${ref}:${path}`])).pipe(
    Effect.mapError((e) => new CannotRun({ message: `${path} at ${ref}: ${e.message}` })));
});

/** The decisions in force at `from` whose file is gone at `head`, with no decision in force there that supersedes them. */
const lostDecisions = Effect.fnUntraced(function* (root: string, from: string, head: string) {
  const out: string[] = [];
  for (const path of names(yield* git(root, ["diff", "-z", "--name-only", "--no-renames", "--diff-filter=D", from, head, "--", "docs/decisions/"]))) {
    const id = DECISION.exec(path)?.[1];
    if (id === undefined || (yield* decisionAt(root, from, path)).status !== "in-force") continue;
    // git grep exits 1 when no file names the id.
    const found = yield* runGit(root, ["grep", "-z", "-l", "-F", `"${id}"`, head, "--", "docs/decisions/"]);
    const citing = yield* Effect.forEach(names(found.stdout).map((f) => f.slice(head.length + 1)).filter((f) => DECISION.test(f)), (f) => decisionAt(root, head, f));
    if (!citing.some((d) => d.status === "in-force" && d.supersedes?.includes(id))) out.push(id);
  }
  return out;
});

/** The commits a message says the change undoes, as sha prefixes. Pure. */
export function saidUndone(messages: string): string[] {
  return [...messages.matchAll(/^\s*Undoes: ([0-9a-f]{7,40})\s+\S|This reverts commit ([0-9a-f]{7,40})/gm)].map((m) => (m[1] ?? m[2])!);
}

/** True when a diff brings back a line, not counting one that only gains or loses its comma. Pure. */
export function bringsBack(diff: string): boolean {
  const lines = (mark: string) => diff.split("\n").filter((l) => l.startsWith(mark) && !l.startsWith(mark.repeat(3))).map((l) => l.slice(1).trim().replace(/,$/, "")).filter(Boolean);
  const held = new Set(lines("-"));
  return lines("+").some((l) => !held.has(l));
}

/** The files among `paths` that come back when `sha` is applied to `ref` again without a conflict. */
const broughtBack = Effect.fnUntraced(function* (root: string, sha: string, ref: string, paths: readonly string[]) {
  const merged = yield* runGit(root, ["merge-tree", "--write-tree", "--name-only", "--no-messages", "-z", "--merge-base", `${sha}^`, ref, sha]);
  if (merged.status !== 0 && merged.status !== 1) return yield* new CannotRun({ message: `git merge-tree of ${sha} on ${ref}: ${merged.stderr.trim()}` });
  const [tree = "", ...conflicts] = names(merged.stdout);
  const out: string[] = [];
  for (const path of names(yield* git(root, ["diff", "-z", "--name-only", "--no-renames", ref, tree]))) {
    if (paths.includes(path) && !conflicts.includes(path) && bringsBack(yield* git(root, ["diff", "-U0", "--no-renames", ref, tree, "--", path]))) out.push(path);
  }
  return out;
});

/** What the change `base...head` loses. `proof` is the pull request's own head on a merge group. */
export const nothingLost = Effect.fn("preflight.nothingLost")(function* (root: string, base: string, head: string, proof?: string) {
  const from = (yield* git(root, ["merge-base", base, head])).trim();
  const changed = new Set(names(yield* git(root, ["diff", "-z", "--name-only", "--no-renames", from, head])));
  // A moved file is not lost: `git diff -M` lists its old path, then its new one, after a status R.
  const moved = new Set<string>();
  const status = names(yield* git(root, ["diff", "-z", "-M", "--diff-filter=R", "--name-status", from, head]));
  for (let i = 1; i < status.length; i += 3) moved.add(status[i]!);
  // The branch was cut below the queue's base, and that is where an old working tree's losses sit.
  const cut = proof === undefined ? from : (yield* git(root, ["merge-base", base, proof])).trim();
  const messages = yield* Effect.forEach([head, ...(proof === undefined ? [] : [proof])], (tip) => git(root, ["log", "--format=%B", `${base}..${tip}`]));
  const said = saidUndone(messages.join("\n"));
  const undone: Undone[] = [];
  for (const line of (yield* git(root, ["log", "--first-parent", "--min-parents=1", `--max-count=${WINDOW}`, "--format=%H %s", cut])).split("\n").filter(Boolean)) {
    const sha = line.slice(0, 40);
    if (said.some((s) => sha.startsWith(s))) continue;
    const touched = names(yield* git(root, ["diff", "-z", "--name-only", "--no-renames", `${sha}^`, sha]));
    const ours = touched.filter((p) => changed.has(p) && !moved.has(p));
    if (!ours.some((p) => PLAN.test(p)) && ours.length < touched.length) continue;
    const back = yield* broughtBack(root, sha, head, ours);
    const already = back.length === 0 ? [] : yield* broughtBack(root, sha, from, back);
    const gone = back.filter((p) => !already.includes(p));
    const paths = gone.length === touched.length ? gone : gone.filter((p) => PLAN.test(p));
    if (paths.length > 0) undone.push({ sha, subject: line.slice(41), paths });
  }
  return { decisions: yield* lostDecisions(root, from, head), undone } satisfies Lost;
});

/** The same as findings, one for each decision and each commit undone. Pure. */
export const lostFound = (lost: Lost): readonly Found[] => [
  ...lost.decisions.map((id) => ({ message: `${id} is in force and its file is deleted, with no decision that supersedes it` })),
  ...lost.undone.map((u) => ({ message: `it undoes ${u.sha.slice(0, 9)} "${u.subject}" in ${u.paths.join(", ")}` })),
];

/** What the gate prints. Pure. */
export function lostLines(lost: Lost): string[] {
  if (lost.decisions.length + lost.undone.length === 0) return ["pass  nothing lost: no decision in force deleted without a successor, and no recent commit of main undone in silence"];
  return [
    "FAIL  nothing lost: this change takes out what main holds",
    ...lost.decisions.map((id) => `  ${id} is in force and its file is deleted. Put it back, or name ${id} in \`supersedes\` of the decision in force that replaces it.`),
    ...lost.undone.flatMap((u) => [`  It undoes ${u.sha.slice(0, 9)} "${u.subject}" in:`, ...u.paths.map((p) => `    ${p}`),
      `    If that was not meant, a commit was written from a working tree older than main. Put it back: git checkout ${u.sha.slice(0, 9)} -- <file>, or edit the row back in.`,
      `    If it was meant, say so in a commit message: Undoes: ${u.sha.slice(0, 9)} <why>`]),
  ];
}
