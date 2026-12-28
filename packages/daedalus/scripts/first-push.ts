// The first-push gate (D11 gate 5, EE-703): a build pushes its failing test alone, before any of its code, so GitHub's own
// log of pushes says which came first. The workflow runs it on every push and body edit of a pull request:
//
//   node packages/daedalus/scripts/preflight.ts --shown-first <number> --base <ref> --head <ref> [--repo <owner/name>]
//
// It reads the log of the pull request's branch and walks it from the oldest push. The first push that matters decides: it
// holds the first commit the record names and none of the build's code, or the build is refused. Commits below the first
// one, and commits the base holds, are not the build's. A branch name whose earlier pull request is merged starts again there.
//
// It asks builds whose first commit is from after ANSWER, and not the ones that EE-698 or a decision under `written_after`
// covers, which first-commit.ts judges. Work begun before ANSWER whose commits were made again went up in one push at
// times: its record names EE-703 and says so, and GitHub saw it by LAST. A base that does not hold EE-703 asks nothing.
//
// A log that can't be read, that lacks the branch's beginning, or that names a commit git can't get is CannotRun, exit code 2.
// What it does not prove: that the test was written first. Somebody who writes the code and holds it back passes.

import { Effect, Schema } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Process } from "../../effect-base/src/process.ts";
import { allowedLater, BuildText, commits, DECISION as LATE, isCode, readAt, saidOpenly, Status } from "./first-commit.ts";

export const DECISION = "EE-703";
/** The minute of Torian's answer: builds whose first commit is older are not asked. */
export const ANSWER = "2026-12-28T08:19Z";
/** Until when, by GitHub's clock, work begun before ANSWER may go up in one push. */
export const LAST = "2026-12-28T12:00Z";

const Push = Schema.Struct({ before: Schema.String, after: Schema.String, timestamp: Schema.String, activity_type: Schema.String });
type Push = typeof Push.Type;
const Head = Schema.Struct({ ref: Schema.String, from: Schema.NullOr(Schema.String) });
const Closed = Schema.Struct({ merged_at: Schema.NullOr(Schema.String) });

/** What the gate says of one build. `note` is a build let through on the sentence its record holds. */
export interface FirstPush { readonly build: string; readonly verdict: "shown" | "note" | "refused"; readonly says: string }

const run = Effect.fnUntraced(function* (root: string, command: string, args: readonly string[]) {
  return yield* (yield* Process).run({ feature: "first-push", command, args, cwd: root });
});
/** The lines `gh api` prints for a path, each read as `schema`. */
const lines = Effect.fnUntraced(function* <A>(root: string, path: string, jq: string, schema: Schema.Codec<A, unknown>) {
  const r = yield* run(root, "gh", ["api", "--paginate", path, "--jq", jq]);
  if (r.status !== 0) return yield* new CannotRun({ message: `gh api ${path}: ${r.stderr.trim() || r.stdout.trim()}` });
  return yield* Effect.forEach(r.stdout.split("\n").filter(Boolean), (l) => Schema.decodeUnknownEffect(Schema.fromJsonString(schema))(l).pipe(
    Effect.mapError((e) => new CannotRun({ message: `gh api ${path} did not answer as expected: ${e.message}` }))));
});

/** The pushes of a branch since its last merged pull request, oldest first. */
const pushesOf = Effect.fnUntraced(function* (root: string, repo: string, ref: string) {
  const log = [...yield* lines(root, `repos/${repo}/activity?ref=${encodeURIComponent(`refs/heads/${ref}`)}&per_page=100`, ".[] | {before, after, timestamp, activity_type}", Push)]
    .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  const closed = yield* lines(root, `repos/${repo}/pulls?head=${encodeURIComponent(`${repo.split("/")[0]}:${ref}`)}&state=closed&per_page=100`, ".[] | {merged_at}", Closed);
  const start = Math.max(0, ...closed.map((c) => c.merged_at === null ? 0 : Date.parse(c.merged_at)));
  if (log[0] === undefined || (log[0].activity_type !== "branch_creation" && Date.parse(log[0].timestamp) > start)) {
    return yield* new CannotRun({ message: `GitHub's log of pushes does not hold the beginning of ${ref}` });
  }
  return log.filter((p) => p.activity_type !== "branch_deletion" && Date.parse(p.timestamp) > start);
});

/** The first push that holds the build's first commit or its code, and which of the two it holds. */
const firstThatMatters = Effect.fnUntraced(function* (root: string, base: string, first: string, code: ReadonlySet<string>, pushes: readonly Push[]) {
  for (const push of pushes) {
    const there = Effect.map(run(root, "git", ["cat-file", "-e", `${push.after}^{commit}`]), (r) => r.status === 0);
    if (!(yield* there)) {
      yield* run(root, "git", ["fetch", "--quiet", "origin", push.after]);
      if (!(yield* there)) return yield* new CannotRun({ message: `git can't get ${push.after.slice(0, 9)}, pushed at ${push.timestamp}` });
    }
    const test = (yield* run(root, "git", ["merge-base", "--is-ancestor", first, push.after])).status === 0;
    const own = yield* commits(root, [push.after, `^${base}`, `^${first}`]);
    const built = own.some((c) => c.parents.length === 1 && [...c.files.keys()].some((f) => code.has(f)));
    if (test || built) return { push, test, built };
  }
  return undefined;
});

/** The gate on the builds of a pull request that its base does not hold. */
export const firstPushes = Effect.fn("preflight.firstPushes")(function* (
  root: string, repo: string, pr: number, base: string, target: string, builds: readonly { readonly id: string; readonly path: string; readonly skeleton: string | null }[],
) {
  const out: FirstPush[] = [];
  if ((yield* readAt(root, base, `docs/decisions/${DECISION}.json`, Status))?.status !== "in-force") return out;
  const asked = yield* Effect.filter(builds, Effect.fnUntraced(function* ({ path, skeleton }) {
    const record = yield* readAt(root, target, path, BuildText);
    if (skeleton === null || record?.spec === undefined || record.spec.acceptance.length === 0) return false;
    if (saidOpenly(record) !== undefined && record.decisions.includes(LATE)) return false;
    if (yield* allowedLater(root, base, record.spec.written_after)) return false;
    const [first] = yield* commits(root, ["-1", skeleton]);
    return first !== undefined && first.at >= Date.parse(ANSWER) / 1000;
  }));
  if (asked.length === 0) return out;
  const [head] = yield* lines(root, `repos/${repo}/pulls/${pr}`, "{ref: .head.ref, from: .head.repo.full_name}", Head);
  if (head === undefined) return yield* new CannotRun({ message: `GitHub did not answer pull request ${pr}` });
  if (head.from !== repo) return asked.map(({ id }): FirstPush => ({ build: id, verdict: "refused", says: "the pull request comes from a copy of the repository, whose pushes are not in this repository's log" }));
  const pushes = yield* pushesOf(root, repo, head.ref);
  for (const { id, path, skeleton } of asked) {
    const first = skeleton!, short = first.slice(0, 9);
    // Every commit of the change that is not below the first one, also one that a merge brought in beside it.
    const own = yield* commits(root, [target, `^${first}`, `^${base}`]);
    const code = new Set(own.filter((c) => c.parents.length === 1).flatMap((c) => [...c.files.keys()].filter(isCode)));
    const seen = yield* firstThatMatters(root, base, first, code, pushes);
    if (seen === undefined) { out.push({ build: id, verdict: "refused", says: `no push of ${head.ref} held ${short}` }); continue; }
    const { push, test, built } = seen;
    if (test && !built) { out.push({ build: id, verdict: "shown", says: `${short} was pushed at ${push.timestamp}, ${code.size === 0 ? "and no code follows it yet" : "before any of its code"}` }); continue; }
    const saw = test ? `${short} and its code went up in one push, at ${push.timestamp}` : `${push.after.slice(0, 9)} held its code, and was pushed at ${push.timestamp}, before ${short}`;
    const record = yield* readAt(root, target, path, BuildText);
    const said = [record?.code_came_first, record?.no_design].find((t) => t?.includes(DECISION));
    if (said === undefined) out.push({ build: id, verdict: "refused", says: saw });
    else if (!record!.decisions.includes(DECISION)) out.push({ build: id, verdict: "refused", says: `${saw}. Its record says so and does not name ${DECISION} in \`decisions\`` });
    else if (Date.parse(push.timestamp) > Date.parse(LAST)) out.push({ build: id, verdict: "refused", says: `${saw}, after ${LAST}, when work begun before ${ANSWER} could last go up so` });
    else out.push({ build: id, verdict: "note", says: `${saw}. The reviewer checks that it was begun before ${ANSWER}. Its record says: ${said}` });
  }
  return out;
});

/** What the gate prints. Pure. */
export function firstPushLines(found: readonly FirstPush[]): string[] {
  if (found.length === 0) return [`pass  first push: no build of this change is asked (${DECISION})`];
  return found.flatMap((f) => f.verdict === "refused"
    ? [`FAIL  first push: ${f.build}: ${f.says}`, `  A build pushes its failing test and its record alone, and its code after that (${DECISION}). No pull request is needed for the first push. A late one needs a person's decision under \`written_after\` (EE-692).`]
    : [`${f.verdict === "shown" ? "pass" : "note"}  first push: ${f.build}: ${f.says}`]);
}
