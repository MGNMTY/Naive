// What the state command reads beside git: what GitHub says of a build's pull request, and the small readers the command
// shares. The command itself is packages/daedalus/scripts/essence-state.ts, a tool of this repository, because it runs
// the preflight, which is not shipped in the package.
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import type { AlsoOnGitHub, OnGitHub } from "./facts.ts";
import { checksWaited } from "./line.ts";

export const run = Effect.fn("essence.run")(function* (root: string, command: string, args: readonly string[]) {
  return yield* runProcess({ feature: "essence-state", command, args: [...args], cwd: root });
});
export const out = Effect.fn("essence.out")(function* (root: string, command: string, args: readonly string[]) {
  const r = yield* run(root, command, args);
  if (r.status !== 0) return yield* new CannotRun({ message: `${command} ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout;
});
const json = (what: string, text: string) => Effect.try({ try: () => JSON.parse(text) as unknown, catch: () => new CannotRun({ message: `${what} did not answer JSON` }) });

const Pull = Schema.Struct({ merged: Schema.Boolean, head: Schema.Struct({ sha: Schema.String }) });
const Runs = Schema.Struct({ check_runs: Schema.Array(Schema.Struct({ name: Schema.String, conclusion: Schema.NullOr(Schema.String), started_at: Schema.NullOr(Schema.String) })) });
const Status = Schema.Struct({ statuses: Schema.Array(Schema.Struct({ context: Schema.String, state: Schema.String })) });
export const read = <A>(schema: Schema.Codec<A, unknown>, what: string, text: string) =>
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

const Joining = Schema.Struct({ merged: Schema.Boolean, draft: Schema.Boolean, mergeable: Schema.NullOr(Schema.Boolean), merge_commit_sha: Schema.NullOr(Schema.String), body: Schema.NullOr(Schema.String), head: Schema.Struct({ sha: Schema.String }) });
const Comments = Schema.Array(Schema.Struct({ body: Schema.NullOr(Schema.String), html_url: Schema.String, author_association: Schema.String, user: Schema.NullOr(Schema.Struct({ login: Schema.String })) }));
const PAGE = 100;
/** Who may post the verifier's report: its workflow, an owner or a member (.github/workflows/verifier.yml). */
const trusted = (c: typeof Comments.Type[number]): boolean => c.user?.login === "github-actions[bot]" || c.author_association === "OWNER" || c.author_association === "MEMBER";

/** What GitHub says beside `onGitHub` (EE-789): where the verifier's report on the head is, whether the head can join main, what it waits on, whether the tests passed on the joined commit, and the pull request's text. */
export const alsoOnGitHub = Effect.fn("essence.alsoOnGitHub")(function* (root: string, repo: string, pr: number) {
  const api = <A>(schema: Schema.Codec<A, unknown>, what: string, path: string) => out(root, "gh", ["api", `repos/${repo}/${path}`]).pipe(Effect.flatMap((text) => read(schema, what, text)));
  const pull = yield* api(Joining, `pull request ${pr}`, `pulls/${pr}`);
  const runsOf = (sha: string) => api(Runs, "check runs", `commits/${sha}/check-runs?per_page=${PAGE}`);
  const { check_runs } = yield* runsOf(pull.head.sha);
  const { statuses } = yield* api(Status, "statuses", `commits/${pull.head.sha}/status`);
  let report: string | null = null;
  for (let page = 1; ; page++) {
    const comments = yield* api(Comments, "comments", `issues/${pr}/comments?per_page=${PAGE}&page=${page}`);
    for (const c of comments) if (trusted(c) && new RegExp(`^(?:PASS|FAIL|QUOTES) ${pull.head.sha}\\b`).test(c.body ?? "")) report = c.html_url;
    if (comments.length < PAGE) break;
  }
  const joined = pull.merged && pull.merge_commit_sha !== null ? (yield* runsOf(pull.merge_commit_sha)).check_runs : [];
  return {
    report, joins: pull.mergeable === true && !pull.draft,
    checksWaited: checksWaited({ draft: pull.draft, runs: check_runs, verifier: statuses.find((x) => x.context === "verifier")?.state ?? null }),
    testedJoined: checksWaited({ draft: false, runs: joined, verifier: "success" }).every((w) => w !== "its check test"), body: pull.body ?? "",
  } satisfies AlsoOnGitHub;
});
