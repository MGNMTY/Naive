// When a build reached each of its states, and whether it ever went back (EE-796), worked out from what GitHub kept of its
// pull request: each pushed head, when its checks ended, the verifier's verdicts and the merge. Nothing is stored here, so
// every copy of the repository gives the same history and no second log can disagree with it.
//
// What it does not know: the record is read as the last head holds it, so a state that rested on an earlier wording of
// the record is judged by the present one. A state reached before the first push has the time of that push.
import { Effect, Schema } from "effect";
import { BEFORE } from "../../../statechart/src/alpha.ts";
import { thingsOf } from "./build-things.ts";
import { factsOf, type OnGitHub, type Seen } from "./facts.ts";
import { out, read } from "./state.ts";
import { changesOf, type Change } from "./watch.ts";

/** One pushed head: when it was pushed, and when each of its checks and verdicts ended and how. */
export interface PushedHead {
  readonly sha: string;
  readonly at: string;
  readonly ended: readonly { readonly what: "preflight" | "test" | "verifier"; readonly passed: boolean; readonly at: string }[];
}
/** What GitHub kept of one pull request. */
export interface Kept { readonly heads: readonly PushedHead[]; readonly mergedAt: string | null }
/** What was known at one moment. */
export interface Moment { readonly at: string; readonly head: string; readonly github: OnGitHub }

/** Each moment something became known, in order. A push starts again from nothing, and what an older head's check says after it no longer counts. `taken` says whether an agent holds or held the build. Pure. */
export const momentsOf = (kept: Kept, taken: boolean): Moment[] => {
  const heads = [...kept.heads].sort((a, b) => a.at.localeCompare(b.at));
  const moments = heads.flatMap((h, n) => {
    const until = heads[n + 1]?.at;
    let github: OnGitHub = { claimed: taken, preflight: false, testsPass: false, verifier: null, merged: false };
    const seen: Moment[] = [{ at: h.at, head: h.sha, github }];
    for (const e of [...h.ended].sort((a, b) => a.at.localeCompare(b.at))) {
      if (until !== undefined && e.at >= until) break;
      github = e.what === "preflight" ? { ...github, preflight: e.passed } : e.what === "test" ? { ...github, testsPass: e.passed } : { ...github, verifier: e.passed ? "pass" : "fail" };
      seen.push({ at: e.at, head: h.sha, github });
    }
    return seen;
  });
  const last = moments.at(-1);
  return kept.mergedAt === null || last === undefined ? moments : [...moments.filter((m) => m.at < kept.mergedAt!), { at: kept.mergedAt, head: last.head, github: { ...last.github, merged: true } }];
};

/** A build's things at one moment: the facts of `seen`, with GitHub as it stood then. */
const thingsAt = (seen: Seen, m: Moment) => {
  const { github } = m;
  const waits = [...(github.preflight ? [] : ["its check preflight"]), ...(github.testsPass ? [] : ["its check test"]), ...(github.verifier === "pass" ? [] : ["the verifier"])];
  const also = seen.alsoGitHub;
  const things = thingsOf(factsOf({ ...seen, readiness: github.preflight ? "ready" : "unplanned", github,
    alsoGitHub: also === null ? null : { ...also, report: github.verifier === null ? null : also.report, checksWaited: waits, testedJoined: github.merged && also.testedJoined } }));
  return { "Requirement Item": things.requirement ?? BEFORE, "Software System Element": things.element ?? BEFORE, Task: things.task ?? BEFORE };
};

/** Every change of a build's state with the time it happened, a move back like a move on. Pure. */
export const historyOf = (id: string, seen: Seen, moments: readonly Moment[]): Change[] => {
  let before: Readonly<Record<string, string>> | null = null;
  return moments.flatMap((m) => {
    const now = thingsAt(seen, m), moved = changesOf(id, before, now, m.at);
    before = now;
    return moved;
  });
};

const Pull = Schema.Struct({ created_at: Schema.String, merged_at: Schema.NullOr(Schema.String), closed_at: Schema.NullOr(Schema.String), head: Schema.Struct({ ref: Schema.String }) });
const Started = Schema.Struct({ workflow_runs: Schema.Array(Schema.Struct({ head_sha: Schema.String, created_at: Schema.String })) });
const Ended = Schema.Struct({ check_runs: Schema.Array(Schema.Struct({ name: Schema.String, conclusion: Schema.NullOr(Schema.String), completed_at: Schema.NullOr(Schema.String) })) });
const Verdicts = Schema.Array(Schema.Struct({ context: Schema.String, state: Schema.String, created_at: Schema.String }));
/** The most GitHub gives at a time. A page that holds fewer is the last. */
const PAGE = 100;
/** Every row of a list GitHub gives page by page, or those up to the page on which `enough` says nothing further is wanted. */
export const every = Effect.fnUntraced(function* <A, E, R>(ask: (page: string) => Effect.Effect<readonly A[], E, R>, enough: (last: A) => boolean = () => false) {
  const all: A[] = [];
  for (let page = 1; ; page++) {
    const some = yield* ask(`per_page=${PAGE}&page=${page}`), last = some.at(-1);
    all.push(...some);
    if (last === undefined || some.length < PAGE || enough(last)) return all;
  }
});
const KNOWN = ["preflight", "test"] as const;
/** The endings that say something. A run that a newer one cancelled, or that a draft skipped, judged nothing. */
const JUDGED = ["success", "failure", "timed_out"];

/** Reads what GitHub kept of a pull request. A head GitHub started no check for is not among them. */
export const keptOnGitHub = Effect.fn("essence.keptOnGitHub")(function* (root: string, repo: string, pr: number) {
  const api = <A>(schema: Schema.Codec<A, unknown>, what: string, path: string) => out(root, "gh", ["api", `repos/${repo}/${path}`]).pipe(Effect.flatMap((text) => read(schema, what, text)));
  const pull = yield* api(Pull, `pull request ${pr}`, `pulls/${pr}`);
  // A branch name can be used again, so only what started while this pull request was open is its own. GitHub gives 100 at a
  // time, newest first, so every page is read: the first push is on the last one.
  const workflow_runs = yield* every((page) => api(Started, "workflow runs", `actions/runs?branch=${encodeURIComponent(pull.head.ref)}&event=pull_request&created=${pull.created_at}..${pull.closed_at ?? "*"}&${page}`).pipe(Effect.map((r) => r.workflow_runs)));
  const own = workflow_runs.filter((r) => r.created_at >= pull.created_at && (pull.closed_at === null || r.created_at <= pull.closed_at));
  const pushed = new Map<string, string>();
  for (const r of [...own].sort((a, b) => a.created_at.localeCompare(b.created_at))) if (!pushed.has(r.head_sha)) pushed.set(r.head_sha, r.created_at);
  const heads = yield* Effect.forEach([...pushed], ([sha, at]) => Effect.gen(function* () {
    const check_runs = yield* every((page) => api(Ended, "check runs", `commits/${sha}/check-runs?filter=all&${page}`).pipe(Effect.map((r) => r.check_runs)));
    const verdicts = yield* every((page) => api(Verdicts, "verdicts", `commits/${sha}/statuses?${page}`));
    return { sha, at, ended: [
      ...check_runs.flatMap((r) => KNOWN.flatMap((what) => (r.name === what && r.completed_at !== null && r.conclusion !== null && JUDGED.includes(r.conclusion) ? [{ what, passed: r.conclusion === "success", at: r.completed_at }] : []))),
      ...verdicts.flatMap((v) => (v.context === "verifier" && (v.state === "success" || v.state === "failure") ? [{ what: "verifier" as const, passed: v.state === "success", at: v.created_at }] : [])),
    ] } satisfies PushedHead;
  }), { concurrency: 4 });
  return { heads, mergedAt: pull.merged_at } satisfies Kept;
});

/** What a person reads: each change with its time, in order. */
export const historyLines = (changes: readonly Change[]): string[] => changes.map((c) => `  ${c.at}  ${c.thing}: ${c.from} -> ${c.to}`);
