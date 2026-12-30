// Claims: one agent per build (D11). An agent holds a build's claim before it writes code for it, so agents in
// different harnesses (Claude Code, Hermes, Grok, a local model) never build the same thing. The claim is the git ref
// `refs/claims/<build id>` on GitHub; its commit holds `claim.json`. The rules are pure, in
// packages/naive/src/engine/kinds/claim.ts; this module is the program around them, over one port.
//
//   node packages/daedalus/scripts/claims.ts take <build> --agent <harness>:<session> --branch <branch> [--from <branch>]
//   node packages/daedalus/scripts/claims.ts release <build> --agent <harness>:<session> | --person <name>
//   node packages/daedalus/scripts/claims.ts list [<build> ...]          every claim, and each build named: free or claimed
//   node packages/daedalus/scripts/claims.ts expire                     the expiry job: deletes every expired claim
//   node packages/daedalus/scripts/claims.ts queue [--repo <owner/name>]  the builder queue: work an outside agent may take
//
// `take` reads the build's state the way the preflight does: the build record on <branch>, against origin/main, and a
// skeleton whose only failing nodes are its acceptance tests counts as ready (`claimable`); one whose spec inputs main
// changed after the skeleton is refused as `re-cut needed`. So
// the branch carries the build's record, `<build>.json` in whichever build folder its views name (start it from the
// build's skeleton), before the take. Every
// command reaches GitHub through the `origin` remote, git and `gh api`; when GitHub cannot be read it fails (exit 2).
//
// The port, ClaimRefs, has no "update": a claim is created once and deleted once. Its git implementation creates the
// ref with a create-only push (`git push --force-with-lease=refs/claims/<b>: origin <sha>:refs/claims/<b>`, the empty
// expected value meaning "must not exist"), so when two agents race one push is rejected. That is what the model's
// NeverStolen needs (docs/master/daedalus/models/claim/noatomic.cfg): reading the list first and then writing is the bug.
// The last push time comes from GitHub's repository activity API, never from a commit date or an agent's clock.
// A release and the expiry job delete a ref with a lease on the commit `ls-remote` just read, so a ref another agent
// pushed in between is left alone.

import { Context, Data, Effect, Layer, Schema } from "effect";
import { join } from "node:path";
import { BUILD_DIRS, buildIdOf } from "../src/builds.ts";
import { isDocsPath } from "./ci-paths.ts";
import { CannotRun, Refused } from "../../effect-base/src/errors.ts";
import { Process } from "../../effect-base/src/process.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { nowIso } from "../../../packages/naive/src/platform/clock.ts";
import type { Instant } from "../../statechart/src/machine.ts";
import {
  CLAIM_REF_PREFIX, Claim, claimGate, claimLines, claimState, isLive, mayRelease, refusalMessage, refuseTake,
  type ChecksState, type CommitClaims, type LiveClaim, type OtherClaim, type PullState, type Releaser,
} from "../../../packages/naive/src/engine/kinds/claim.ts";
import { mainRef } from "../../effect-base/src/main-ref.ts";
import { repository } from "../src/where.ts";

/** The ref exists: another agent holds the build. */
export class ClaimTaken extends Data.TaggedError("ClaimTaken")<{ build: string; by: string; message: string }> {}

/** One claim as GitHub has it now. */
export interface ClaimRead {
  readonly claim: Claim;
  readonly last_push: Instant | null;
  readonly pull: PullState;
  /** The pull request's required checks and verifier verdict on its head (`gh api .../commits/<sha>/check-runs`). */
  readonly checks?: ChecksState;
}

export type ClaimRefsShape = {
  /** Every claim ref, with its branch's last push and pull request. */
  readonly list: () => Effect.Effect<readonly ClaimRead[], CannotRun>;
  /** Creates the ref, or fails with ClaimTaken when it exists. Never overwrites. */
  readonly create: (claim: Claim) => Effect.Effect<void, ClaimTaken | CannotRun>;
  /** Deletes the ref. A missing ref is not an error. */
  readonly remove: (build: string) => Effect.Effect<void, CannotRun>;
  /** The paths a branch changes against main. */
  readonly changed: (branch: string) => Effect.Effect<readonly string[], CannotRun>;
  /** Whether a commit is on a branch. */
  readonly contains: (branch: string, sha: string) => Effect.Effect<boolean, CannotRun>;
  /** The commits from main to `head`, each with its `Claim:` trailer values (`git log --format` with %(trailers)). */
  readonly commits: (head: string) => Effect.Effect<readonly CommitClaims[], CannotRun>;
};

/** The claim refs service. Yield it inside Effect.gen: `const refs = yield* ClaimRefs`. */
export const ClaimRefs = Context.Service<"naive/ClaimRefs", ClaimRefsShape>("naive/ClaimRefs");

/** What the memory double starts from: claims, each branch's changed paths and its commits. */
export interface MemoryClaims {
  readonly claims?: readonly ClaimRead[];
  readonly branches?: Readonly<Record<string, { readonly paths: readonly string[]; readonly commits: readonly string[] }>>;
  /** The commits from main to each head, with their trailers. */
  readonly history?: Readonly<Record<string, readonly CommitClaims[]>>;
  /** GitHub cannot be read: every call fails with CannotRun, so a caller must fail closed (gap row 4). */
  readonly down?: boolean;
}

/** Claim refs in memory, for tests. `create` checks and sets in one synchronous step, as git's create-only push does. */
export const ClaimRefsMemory = (start: MemoryClaims = {}): Layer.Layer<"naive/ClaimRefs"> => {
  const refs = new Map((start.claims ?? []).map((c) => [c.claim.build, c] as const));
  const branches = start.branches ?? {};
  const history = start.history ?? {};
  if (start.down) {
    const down = Effect.fail(new CannotRun({ message: "GitHub cannot be read" }));
    return Layer.succeed(ClaimRefs, { list: () => down, create: () => down, remove: () => down, changed: () => down, contains: () => down, commits: () => down });
  }
  return Layer.succeed(ClaimRefs, {
    list: () => Effect.sync(() => [...refs.values()]),
    create: (claim) => Effect.suspend(() => {
      const had = refs.get(claim.build);
      if (had) return Effect.fail(new ClaimTaken({ build: claim.build, by: had.claim.agent, message: `build ${claim.build} is claimed by ${had.claim.agent}` }));
      refs.set(claim.build, { claim, last_push: null, pull: "none" });
      return Effect.void;
    }),
    remove: (build) => Effect.sync(() => { refs.delete(build); }),
    changed: (branch) => Effect.succeed(branches[branch]?.paths ?? []),
    contains: (branch, sha) => Effect.succeed(branches[branch]?.commits.includes(sha) ?? false),
    commits: (head) => Effect.succeed(history[head] ?? []),
  });
};

const lines = (text: string): string[] => text.split("\n").map((l) => l.trim()).filter(Boolean);
/** A push git refused because the remote ref was not what the lease expected. */
const leaseRefused = (out: string): boolean => /stale info|\[rejected\]|already exists|fetch first/.test(out);

/** The owner and name of a GitHub repository from a remote's URL, or null when it is not GitHub. */
export function repoOf(url: string): string | null {
  const m = /github\.com[/:]([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(url.trim());
  return m ? `${m[1]}/${m[2]}` : null;
}

/** The state of a pull request's head from its check runs and commit statuses (the verifier posts a status). */
function checksOf(runs: readonly { readonly status?: unknown; readonly conclusion?: unknown }[], statuses: readonly { readonly state?: unknown }[]): ChecksState {
  if (runs.length === 0 && statuses.length === 0) return "none";
  const red = ["failure", "timed_out", "action_required", "startup_failure"];
  if (runs.some((r) => red.includes(String(r.conclusion))) || statuses.some((s) => s.state === "failure" || s.state === "error")) return "red";
  if (runs.some((r) => r.status !== "completed") || statuses.some((s) => s.state === "pending")) return "pending";
  return "green";
}

/** A pull request list from GitHub (newest first), as the claim reads it. */
function pullOf(pulls: readonly { readonly state?: unknown; readonly merged_at?: unknown }[]): PullState {
  const p = pulls[0];
  if (!p) return "none";
  if (p.state === "open") return "open";
  return typeof p.merged_at === "string" ? "merged" : "closed";
}

/** `git log` output with %x1f between sha and trailers, %x1e between trailers and %x1d after each commit. */
function parseCommits(out: string): CommitClaims[] {
  return out.split("\x1d").map((c) => c.trim()).filter(Boolean).map((c) => {
    const [sha = "", trailers = ""] = c.split("\x1f");
    return { sha: sha.trim(), claims: trailers.split("\x1e").map((t) => t.trim()).filter(Boolean) };
  });
}

/**
 * Claim refs on GitHub, through git and `gh api` started by Process. `create` pushes a parentless commit holding
 * `claim.json` with `--force-with-lease=refs/claims/<b>:` (empty: the ref must not exist), so of two racing takes one
 * push is rejected and nothing is overwritten. The last push and the pull request come from GitHub's API for the
 * claim's branch (`/activity`, `/pulls`), the checks from `/commits/<sha>/check-runs` and `/status`.
 */
export const ClaimRefsGit = (root: string, remote = "origin"): Layer.Layer<"naive/ClaimRefs", CannotRun, "kernel/Process"> =>
  Layer.effect(ClaimRefs, Effect.gen(function* () {
    const proc = yield* Process;
    const run = (command: string, args: readonly string[], input?: string) =>
      proc.run({ feature: "claims", command, args, cwd: root, ...(input === undefined ? {} : { input }) }).pipe(
        Effect.mapError((e) => e._tag === "CannotRun" ? e : new CannotRun({ message: e.message })));
    const ok = Effect.fnUntraced(function* (command: string, args: readonly string[], input?: string) {
      const r = yield* run(command, args, input);
      if (r.status !== 0) return yield* new CannotRun({ message: `${command} ${args.join(" ")}: ${r.stderr.trim() || r.stdout.trim()}` });
      return r.stdout;
    });
    const git = (args: readonly string[], input?: string) => ok("git", args, input);
    const repo = repoOf(yield* git(["config", "--get", `remote.${remote}.url`]));
    if (!repo) return yield* new CannotRun({ message: `remote ${remote} is not a GitHub repository` });
    const gh = Effect.fnUntraced(function* (path: string) {
      const text = yield* ok("gh", ["api", `repos/${repo}/${path}`]);
      return yield* Effect.try({ try: () => JSON.parse(text) as unknown, catch: () => new CannotRun({ message: `gh api ${path} did not answer JSON` }) });
    });
    const list = (v: unknown): readonly Record<string, unknown>[] => Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null) : [];
    const field = (v: unknown, key: string): unknown => typeof v === "object" && v !== null ? (v as Record<string, unknown>)[key] : undefined;
    const q = encodeURIComponent;
    /** Fetches a branch into refs/remotes/<remote>/<branch>; false when the remote has no such branch. */
    const fetchBranch = Effect.fnUntraced(function* (branch: string) {
      const r = yield* run("git", ["fetch", "--quiet", "--no-tags", remote, `+refs/heads/${branch}:refs/remotes/${remote}/${branch}`, `+refs/heads/main:refs/remotes/${remote}/main`]);
      if (r.status === 0) return true;
      if (/couldn't find remote ref/.test(r.stderr)) return false;
      return yield* new CannotRun({ message: `git fetch ${remote} ${branch}: ${r.stderr.trim()}` });
    });
    const readClaim = Effect.fnUntraced(function* (sha: string, ref: string) {
      const text = yield* git(["show", `${sha}:claim.json`]);
      const raw = yield* Effect.try({ try: () => JSON.parse(text) as unknown, catch: () => new CannotRun({ message: `${ref}: claim.json is not JSON` }) });
      return yield* Schema.decodeUnknownEffect(Claim)(raw).pipe(Effect.mapError(() => new CannotRun({ message: `${ref}: claim.json is not a claim` })));
    });
    const readOne = Effect.fnUntraced(function* (claim: Claim) {
      const branch = `refs/heads/${claim.branch}`;
      const pushed = field(list(yield* gh(`activity?ref=${q(branch)}&per_page=1`))[0], "timestamp");
      const pulls = list(yield* gh(`pulls?head=${q(`${repo.split("/")[0]}:${claim.branch}`)}&state=all&per_page=10`));
      const pull = pullOf(pulls);
      const head = field(field(pulls[0], "head"), "sha");
      const checks = pull === "open" && typeof head === "string"
        ? checksOf(list(field(yield* gh(`commits/${head}/check-runs?per_page=100`), "check_runs")), list(field(yield* gh(`commits/${head}/status`), "statuses")))
        : "none";
      const read: ClaimRead = { claim, last_push: typeof pushed === "string" ? new Date(pushed).toISOString() as Instant : null, pull, checks };
      return read;
    });
    return {
      list: Effect.fnUntraced(function* () {
        yield* git(["fetch", "--quiet", "--no-tags", "--prune", remote, `+${CLAIM_REF_PREFIX}*:refs/remotes/${remote}/claims/*`]);
        const refs = lines(yield* git(["for-each-ref", "--format=%(objectname) %(refname)", `refs/remotes/${remote}/claims/`]));
        const out: ClaimRead[] = [];
        for (const line of refs) {
          const [sha = "", ref = ""] = line.split(" ");
          out.push(yield* readOne(yield* readClaim(sha, ref)));
        }
        return out;
      }),
      create: Effect.fnUntraced(function* (claim: Claim) {
        const ref = `${CLAIM_REF_PREFIX}${claim.build}`;
        const blob = (yield* git(["hash-object", "-w", "--stdin"], `${JSON.stringify(claim, null, 2)}\n`)).trim();
        const tree = (yield* git(["mktree"], `100644 blob ${blob}\tclaim.json\n`)).trim();
        const commit = (yield* git(["commit-tree", tree, "-m", `claim ${claim.build} for ${claim.agent}`])).trim();
        const r = yield* run("git", ["push", "--porcelain", `--force-with-lease=${ref}:`, remote, `${commit}:${ref}`]);
        if (r.status === 0) return;
        if (!leaseRefused(r.stdout + r.stderr)) return yield* new CannotRun({ message: `git push ${ref}: ${r.stderr.trim()}` });
        const by = yield* git(["fetch", "--quiet", "--no-tags", remote, `+${ref}:refs/remotes/${remote}/claims/${claim.build}`]).pipe(
          Effect.andThen(readClaim(`refs/remotes/${remote}/claims/${claim.build}`, ref)), Effect.map((c) => c.agent), Effect.orElseSucceed(() => "another agent"));
        return yield* new ClaimTaken({ build: claim.build, by, message: `build ${claim.build} is claimed by ${by}` });
      }),
      remove: Effect.fnUntraced(function* (build: string) {
        const ref = `${CLAIM_REF_PREFIX}${build}`;
        const sha = (yield* git(["ls-remote", remote, ref])).split("\t")[0]?.trim();
        if (!sha) return;
        const r = yield* run("git", ["push", "--porcelain", `--force-with-lease=${ref}:${sha}`, remote, `:${ref}`]);
        if (r.status !== 0 && !leaseRefused(r.stdout + r.stderr)) return yield* new CannotRun({ message: `git push :${ref}: ${r.stderr.trim()}` });
      }),
      changed: Effect.fnUntraced(function* (branch: string) {
        if (!(yield* fetchBranch(branch))) return [];
        return lines(yield* git(["diff", "--name-only", `${remote}/main...${remote}/${branch}`]));
      }),
      contains: Effect.fnUntraced(function* (branch: string, sha: string) {
        if (!(yield* fetchBranch(branch))) return false;
        const r = yield* run("git", ["merge-base", "--is-ancestor", sha, `${remote}/${branch}`]);
        return r.status === 0;
      }),
      commits: Effect.fnUntraced(function* (head: string) {
        return parseCommits(yield* git(["log", "--no-merges", "--format=%H%x1f%(trailers:key=Claim,valueonly,separator=%x1e)%x1d", `${remote}/main..${head}`]));
      }),
    };
  }));

/** A claim as the rules read it at `on`. */
const stateAt = (r: ClaimRead, on: Instant) => claimState({ claim: r.claim, last_push: r.last_push, pull: r.pull, ...(r.checks ? { checks: r.checks } : {}) }, on);

/**
 * Takes a build's claim for `agent` on `branch` at `on`. `ready` is the build's readiness state from the preflight's
 * rule. Refused (rule `claim`) by refuseTake; ClaimTaken when another agent's push won the race. Taking again what the
 * same agent already holds on the same branch answers that claim, so a retried take never fails on itself.
 */
export const takeClaim = Effect.fn("claims.take")(function* (
  build: string, agent: string, branch: string, ready: string, on: Instant, from?: string,
): Effect.fn.Return<Claim, ClaimTaken | Refused | CannotRun, "naive/ClaimRefs"> {
  const refs = yield* ClaimRefs;
  const live: LiveClaim[] = (yield* refs.list()).map((r) => ({ claim: r.claim, state: stateAt(r, on).s })).filter((l) => isLive(l.state));
  const own = live.find((l) => l.claim.build === build && l.claim.agent === agent && l.claim.branch === branch);
  if (own) return own.claim;
  const refusal = refuseTake(build, agent, branch, live, ready);
  if (refusal) return yield* new Refused({ rule: "claim", message: refusalMessage(build, refusal) });
  const claim: Claim = { build, agent, harness: agent.split(":")[0] ?? agent, branch, claimed_at: on, ...(from ? { from } : {}) };
  yield* refs.create(claim);
  return claim;
});

/** Lets a claim go when mayRelease allows it; Refused (rule `claim`) otherwise. Answers false when there was none. */
export const releaseClaim = Effect.fn("claims.release")(function* (
  build: string, by: Releaser, on: Instant,
): Effect.fn.Return<boolean, Refused | CannotRun, "naive/ClaimRefs"> {
  const refs = yield* ClaimRefs;
  const read = (yield* refs.list()).find((r) => r.claim.build === build);
  if (!read) return false;
  if (!mayRelease(by, read.claim, stateAt(read, on).s)) {
    return yield* new Refused({ rule: "claim", message: `build ${build} is claimed by ${read.claim.agent}: only its holder, a person or the expiry job releases it` });
  }
  yield* refs.remove(build);
  return true;
});

/** The expiry job: deletes every claim whose state at `on` is expired, and answers their builds. */
export const expireClaims = Effect.fn("claims.expire")(function* (on: Instant): Effect.fn.Return<readonly string[], CannotRun, "naive/ClaimRefs"> {
  const refs = yield* ClaimRefs;
  const gone: string[] = [];
  for (const r of yield* refs.list()) {
    if (!mayRelease({ kind: "expiry" }, r.claim, stateAt(r, on).s)) continue;
    yield* refs.remove(r.claim.build);
    gone.push(r.claim.build);
  }
  return gone.sort();
});

/**
 * The preflight's claim check for one change: the builds its records name, the paths it touches, its head commit and
 * whether it carries `hold`. It reads the change's commits and their `Claim:` trailers through the port. Answers
 * claimGate's failing lines, empty when it passes; when GitHub cannot be read it fails with CannotRun and the
 * preflight fails, never passes.
 */
export const claimCheck = Effect.fn("claims.check")(function* (
  builds: readonly string[], paths: readonly string[], head: string, hold: boolean, on: Instant,
): Effect.fn.Return<readonly string[], CannotRun, "naive/ClaimRefs"> {
  const refs = yield* ClaimRefs;
  const all = (yield* refs.list()).map((r) => ({ claim: r.claim, state: stateAt(r, on).s }));
  const claims = new Map(all.filter((c) => builds.includes(c.claim.build)).map((c) => [c.claim.build, c] as const));
  const mine = new Set<string>();
  for (const [b, c] of claims) if (yield* refs.contains(c.claim.branch, head)) mine.add(b);
  const holders = new Set([...mine].flatMap((b) => claims.get(b)?.claim.agent ?? []));
  const others: OtherClaim[] = [];
  for (const c of all) {
    if (builds.includes(c.claim.build) || !isLive(c.state) || holders.has(c.claim.agent)) continue;
    others.push({ ...c, paths: yield* refs.changed(c.claim.branch) });
  }
  const commits = yield* refs.commits(head);
  return claimGate({ builds, paths, mine, hold, commits }, claims, others, (p) => SHARED_OUTPUTS.includes(p) || isDocsPath(p));
});

/** Generated files every build may regenerate: never overlap. Pure. */
export const SHARED_OUTPUTS: readonly string[] = [
  "packages/naive/src/checks/graph-coverage.json",
  "packages/naive/src/records/types/records.d.ts",
  "packages/naive/src/engine/kinds/blocks.ts",
  "doc-claims.lock.json",
];

/** What `list` and roadmap state print: one line per claim, then `free` for each named build no live claim holds. */
export const claimReport = Effect.fn("claims.list")(function* (builds: readonly string[], on: Instant): Effect.fn.Return<readonly string[], CannotRun, "naive/ClaimRefs"> {
  const read = [...(yield* (yield* ClaimRefs).list())].sort((a, b) => a.claim.build.localeCompare(b.claim.build));
  const states = read.map((r) => { const { s, data } = stateAt(r, on); return { claim: r.claim, state: s, data }; });
  const out = [...claimLines(states)];
  for (const c of states) {
    if (c.state === "expired") out.push(`${c.claim.build}  expired, was ${c.claim.agent} until ${c.data.expires_at}: free once the expiry job or a person deletes its ref`);
    if (c.state === "released") out.push(`${c.claim.build}  released, its pull request merged`);
  }
  for (const b of builds) if (!states.some((c) => c.claim.build === b && isLive(c.state))) out.push(`${b}  free`);
  return out.length ? out : ["no claims"];
});

/** One open build for the queue: its pull request, its build ids, and the pull request's title. */
export interface QueuedBuild { readonly pr: number; readonly title: string; readonly builds: readonly string[]; readonly pack?: number }
/** One shrink-only list for the queue: its path, how many entries it still holds, and the check that decides each. */
export interface QueuedList { readonly path: string; readonly entries: number; readonly check: string | null }

/** How many entries a shrink-only list holds: array items, and leaves of nested objects, a count counting as itself. Pure. */
export function listSize(value: unknown): number {
  const leaves = (v: unknown): number =>
    Array.isArray(v) ? v.length
    : typeof v === "number" ? v
    : v !== null && typeof v === "object" ? Object.values(v).reduce((n: number, x) => n + leaves(x), 0)
    : 0;
  if (value === null || typeof value !== "object" || Array.isArray(value)) return leaves(value);
  return Object.entries(value).filter(([k]) => k !== "says" && k !== "about").reduce((n, [, v]) => n + leaves(v), 0);
}

/** The check a list's `says` or `about` names (the first packages/... .ts path), or null. Pure. */
export function checkOf(list: unknown): string | null {
  if (list === null || typeof list !== "object") return null;
  const text = ["says", "about"].map((k) => (list as Record<string, unknown>)[k]).find((v) => typeof v === "string");
  return typeof text === "string" ? /packages\/[\w./-]+\.ts/.exec(text)?.[0] ?? null : null;
}

/** The builder queue's lines: open builds with their claim lines, then each shrink-only list with entries left. Pure. */
export function queueLines(builds: readonly QueuedBuild[], claims: readonly string[], lists: readonly QueuedList[]): string[] {
  const out = ["Open builds (take one with: claims.ts take <build> --agent <harness>:<run> --branch <branch>):"];
  if (!builds.length) out.push("  none");
  for (const b of builds) {
    out.push(`  #${b.pr} ${b.title}${b.builds.length ? "" : ": no build record on its branch yet"}${b.pack === undefined ? "" : ` (context pack ${b.pack} tokens)`}`);
    for (const id of b.builds) for (const line of claims.filter((l) => l.split(/\s+/)[0] === id)) out.push(`    ${line}`);
  }
  const left = lists.filter((l) => l.entries > 0);
  out.push("Shrink-only lists (shrink one, then run its check with --fix; the preflight passes a change that only shrinks):");
  if (!left.length) out.push("  none");
  for (const l of left) out.push(`  ${l.path}: ${l.entries} left, decided by ${l.check ?? "the check its file names"}`);
  return out;
}

/** How many other views depend on each view through the declared uses edges, directly or transitively. Pure. */
export function rankViews(edges: readonly { readonly from: string; readonly to: string }[]): Map<string, number> {
  const users = new Map<string, Set<string>>();
  for (const e of edges) if (e.from !== e.to) (users.get(e.to) ?? users.set(e.to, new Set()).get(e.to)!).add(e.from);
  const rank = new Map<string, number>();
  for (const view of users.keys()) {
    const seen = new Set<string>();
    const stack = [...(users.get(view) ?? [])];
    while (stack.length) {
      const u = stack.pop()!;
      if (u === view || seen.has(u)) continue;
      seen.add(u);
      stack.push(...(users.get(u) ?? []));
    }
    rank.set(view, seen.size);
  }
  return rank;
}

/** Builds ordered by the highest rank among the views they realize, ties by pull request number. Pure. */
export function orderByRank<B extends { readonly pr: number; readonly realizes: readonly string[] }>(builds: readonly B[], rank: ReadonlyMap<string, number>): B[] {
  const top = (b: B): number => Math.max(0, ...b.realizes.map((v) => rank.get(v) ?? 0));
  return [...builds].sort((a, b) => top(b) - top(a) || a.pr - b.pr);
}

/** True when a check decides the build: its spec has a skeleton and acceptance tests. Everything else is judgment. Pure. */
export function checkableBuild(record: { readonly spec?: { readonly skeleton: string; readonly acceptance: readonly string[] } }): boolean {
  return record.spec !== undefined && record.spec.skeleton !== "" && record.spec.acceptance.length > 0;
}

/** The design files a builder never edits after its skeleton (gate 10): contracts, models, view text and decisions. */
export const DESIGN: readonly string[] = [
  "docs/master/**/kinds/*.json",
  "docs/master/**/README.md",
  "docs/master/**/*.tla",
  "docs/master/**/*.cfg",
  "docs/decisions/*.json",
];

/** Why a build's spec is not complete enough to claim (gate 9), pure: `missing` holds the view-shape misses per view id. */
export function specGaps(
  build: { readonly realizes: readonly string[]; readonly spec?: { readonly kinds: readonly { readonly kind: string }[] } },
  missing: ReadonlyMap<string, readonly string[]>, contracts: ReadonlySet<string>,
): string[] {
  const out: string[] = [];
  if (!build.spec) return ["the build has no spec, so a builder has nothing closed to build against"];
  for (const v of build.realizes) {
    const misses = missing.get(v);
    if (misses === undefined) out.push(`view ${v} is not a view the view-shape check reads`);
    else if (misses.length) out.push(`view ${v} misses ${misses.length} sections or aspects of the full view shape (${misses.slice(0, 4).join(", ")}${misses.length > 4 ? ", ..." : ""}); complete the view first`);
  }
  for (const k of build.spec.kinds) if (!contracts.has(k.kind)) out.push(`kind ${k.kind} has no contract (docs/master/<view>/kinds/${k.kind}.json); write it first`);
  return out;
}

/** The preflight's claim check on the change base...head (`node packages/daedalus/scripts/preflight.ts --claims [--hold]`), over git.
 *  The preflight hands its own parts in: this runs while preflight.ts is still being evaluated, so importing it here would wait for ever. */
export const preflightClaims = Effect.fn("preflight.claim")(function* (root: string, base: string, head: string, builds: readonly string[], hold: boolean, { BuildRecord, frozenChanged }: Pick<typeof import("./preflight.ts"), "BuildRecord" | "frozenChanged">) {
  const proc = yield* Process;
  const git = Effect.fnUntraced(function* (args: readonly string[]) {
    const r = yield* proc.run({ feature: "preflight", command: "git", args, cwd: root });
    if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
    return r.stdout;
  });
  const paths = lines(yield* git(["diff", "--name-only", `${base}...${head}`]));
  const sha = (yield* git(["rev-parse", head])).trim();
  const out = [...(yield* claimCheck(builds, paths, sha, hold, nowIso() as Instant).pipe(Effect.provide(ClaimRefsGit(root))))];
  if (hold) return out;
  for (const b of builds) {
    let found: { path: string; text: string } | null = null;
    for (const dir of BUILD_DIRS) {
      const path = `${dir}/${b}.json`;
      const text = yield* git(["show", `${head}:${path}`]).pipe(Effect.option);
      if (text._tag === "Some") { found = { path, text: text.value }; break; }
    }
    if (!found) continue;
    const record = yield* Schema.decodeUnknownEffect(BuildRecord)(JSON.parse(found.text)).pipe(Effect.mapError((e) => new CannotRun({ message: `${found.path}: ${String(e)}` })));
    if (!record.spec) continue;
    for (const p of yield* frozenChanged(root, record.spec.skeleton, base, head, DESIGN)) out.push(`build ${b} changes ${p} after its skeleton: a builder never designs; a needed change is a spec amendment a person agrees`);
  }
  return out;
});

// `take --dry-run` (D11): the take's readiness, spec and context-pack verdict with no claim ref written.
// It skips the holder and three-claims checks, which belong to the agent that takes the build, not to the build.
export const dryRun = (build: string, branch: string, ready: string): { ok: true; line: string } | { ok: false; message: string } =>
  ready === "ready" ? { ok: true, line: `${build} is claimable on ${branch}` } : { ok: false, message: `${build} is not claimable: ${ready}` };

/** A build id that is also a safe ref name. */
const BUILD_ID = /^[a-z0-9][a-z0-9._-]*$/;
/** An agent: `<harness>:<session or run>`. */
/**
 * The state `take` measures a build by, from the preflight's readiness. A skeleton's acceptance tests fail until the
 * builder fills the bodies, so a build that is `encoded` only because its `test/` nodes fail is open to claim, as one
 * that is `ready` is. Any other failing node keeps the preflight's state. Pure.
 */
export function claimable(r: { readonly state: string; readonly failing: readonly string[] }): string {
  if (r.failing.some((f) => f.startsWith("re-cut-needed/"))) return "re-cut needed";
  const onlyTests = r.failing.length > 0 && r.failing.every((f) => f.startsWith("test/"));
  return r.state === "encoded" && onlyTests ? "ready" : r.state;
}

const AGENT = /^[a-z0-9][a-z0-9_-]*:[^\s:]+$/;

if (import.meta.url === startedAs()) {
  const root = repository();
  const [command = "", ...args] = process.argv.slice(2);
  const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const words = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
  const usage = (message: string) => new Refused({ rule: "usage", message, hint: "node packages/daedalus/scripts/claims.ts take <build> --agent <harness>:<id> --branch <branch> | release <build> --agent <harness>:<id> | --person <name> | list [<build> ...] | expire" });
  const on = nowIso() as Instant;
  const { preflight } = await import("./preflight.ts");
  const program = Effect.gen(function* () {
    const [build = ""] = words;
    if (command === "list") { for (const line of yield* claimReport(words, on)) console.log(line); return; }
    if (command === "queue") {
      const proc = yield* Process;
      const gh = (args: readonly string[]) => proc.run({ feature: "claims", command: "gh", args, cwd: root }).pipe(
        Effect.flatMap((r) => (r.status === 0 ? Effect.succeed(r.stdout) : Effect.fail(new CannotRun({ message: `gh ${args.join(" ")}: ${r.stderr.trim()}` })))));
      const repo = flag("--repo") ?? "MGNMTY/Naive";
      const open = JSON.parse(yield* gh(["api", `repos/${repo}/issues?labels=open-build&state=open&per_page=100`, "--jq", "[.[] | select(.pull_request) | {pr: .number, title: .title}]"])) as { pr: number; title: string }[];
      const { BuildRecord } = yield* Effect.promise(() => import("./preflight.ts"));
      const found: (QueuedBuild & { realizes: string[] })[] = [];
      const judgment: number[] = [];
      for (const o of open) {
        const pull = JSON.parse(yield* gh(["api", `repos/${repo}/pulls/${o.pr}`, "--jq", "{ref: .head.ref}"])) as { ref: string };
        const files = (yield* gh(["api", `repos/${repo}/pulls/${o.pr}/files?per_page=100`, "--jq", ".[].filename"])).split("\n");
        const entries = files.flatMap((f) => { const p = f.trim(), id = buildIdOf(p); return id ? [{ id, path: p }] : []; });
        const ids = entries.map((e) => e.id);
        const realizes: string[] = [];
        let checkable = entries.length > 0, pack = 0;
        yield* proc.run({ feature: "claims", command: "git", args: ["fetch", "-q", "origin", pull.ref], cwd: root });
        for (const { id, path } of entries) {
          const raw = yield* gh(["api", `repos/${repo}/contents/${path}?ref=${encodeURIComponent(pull.ref)}`, "--jq", ".content"]);
          const record = yield* Schema.decodeUnknownEffect(BuildRecord)(JSON.parse(Buffer.from(raw.trim(), "base64").toString("utf8"))).pipe(Effect.mapError((e) => new CannotRun({ message: `${id}: ${String(e)}` })));
          realizes.push(...record.realizes);
          checkable &&= checkableBuild(record);
          const { buildPack } = yield* Effect.promise(() => import("./context-pack.ts"));
          pack += (yield* buildPack(root, id, `origin/${pull.ref}`).pipe(Effect.orElseSucceed(() => ({ tokens: 0 })))).tokens;
        }
        if (checkable) found.push({ ...o, builds: ids, realizes, pack }); else judgment.push(o.pr);
      }
      const { checkViewInterfaces } = yield* Effect.promise(() => import("../src/checks/check-view-interfaces.ts"));
      const builds: QueuedBuild[] = orderByRank(found, rankViews((yield* checkViewInterfaces()).edges));
      if (judgment.length) console.log(`Left out as judgment work, not for outside agents: ${judgment.map((n) => `#${n}`).join(", ")}`);
      const claims = yield* claimReport(builds.flatMap((b) => b.builds), on);
      // The one registry of shrink-only baselines (EE-409) names each list's check; a list's own text is the fallback.
      const { BASELINES } = yield* Effect.promise(() => import("./preflight-baselines.ts"));
      const fs = yield* Files;
      const lists: QueuedList[] = [];
      for (const b of [...BASELINES].sort((x, y) => x.file.localeCompare(y.file))) {
        const text = yield* fs.readText(join(root, b.file)).pipe(Effect.option);
        if (text._tag === "None") continue;
        const value: unknown = JSON.parse(text.value);
        lists.push({ path: b.file, entries: listSize(value), check: b.check || checkOf(value) });
      }
      for (const line of queueLines(builds, claims, lists)) console.log(line);
      return;
    }
    if (command === "expire") { const gone = yield* expireClaims(on); console.log(gone.length ? `expired: ${gone.join(", ")}` : "no expired claims"); return; }
    if (!BUILD_ID.test(build)) return yield* usage(`a build id is lower case letters, digits, '.', '-' and '_': got "${build}"`);
    if (command === "take") {
      const agent = flag("--agent") ?? "", branch = flag("--branch") ?? "";
      if (!AGENT.test(agent)) return yield* usage(`--agent is <harness>:<session or run>, such as claude:session_01: got "${agent}"`);
      if (!branch) return yield* usage("--branch names the branch the build is pushed on");
      const proc = yield* Process;
      const resolves = (ref: string) => proc.run({ feature: "claims", command: "git", args: ["rev-parse", "--verify", "--quiet", ref], cwd: root }).pipe(Effect.map((r) => r.status === 0));
      const head = (yield* resolves(branch)) ? branch : (yield* resolves(`origin/${branch}`)) ? `origin/${branch}` : null;
      const r = head ? yield* preflight(root, yield* mainRef(root), head) : null;
      let ready = !r ? `unplanned (no branch ${branch} here or on origin)` : r.builds.includes(build) ? claimable(r) : `unplanned (no ${build}.json in either build folder on ${branch})`;
      if (ready === "ready") {
        let stdout = "";
        for (const dir of BUILD_DIRS) {
          const shown = yield* proc.run({ feature: "claims", command: "git", args: ["show", `${head}:${dir}/${build}.json`], cwd: root });
          if (shown.status === 0) { stdout = shown.stdout; break; }
        }
        const { BuildRecord } = yield* Effect.promise(() => import("./preflight.ts"));
        const record = yield* Schema.decodeUnknownEffect(BuildRecord)(JSON.parse(stdout)).pipe(Effect.mapError((e) => new CannotRun({ message: String(e) })));
        const { checkViewSections } = yield* Effect.promise(() => import("../src/checks/check-view-sections.ts"));
        const sections = yield* checkViewSections();
        const missing = new Map<string, string[]>();
        for (const v of record.realizes) missing.set(v, []);
        for (const m of sections.misses) if (missing.has(m.view)) missing.get(m.view)!.push(m.section);
        const listed = yield* proc.run({ feature: "claims", command: "git", args: ["ls-tree", "-r", "--name-only", yield* mainRef(root), "docs/master/"], cwd: root });
        const contracts = new Set(lines(listed.stdout).flatMap((f) => { const m = /\/kinds\/([^/]+)\.json$/.exec(f); return m ? [m[1]!] : []; }));
        const gaps = specGaps(record, missing, contracts);
        // EE-415: a builder reads only its context pack, so a pack that misses an entry or passes its budget blocks the claim.
        const { buildPack, packGaps } = yield* Effect.promise(() => import("./context-pack.ts"));
        gaps.push(...packGaps(yield* buildPack(root, build, head ?? undefined)));
        if (gaps.length) ready = `spec incomplete: ${gaps.join("; ")}`;
      }
      // --dry-run: every check a take runs, and no claim ref written (an open build is cut only when this says ready).
      if (args.includes("--dry-run")) {
        const d = dryRun(build, branch, ready);
        if ("message" in d) return yield* new Refused({ rule: "ready", message: d.message });
        console.log(d.line);
        return;
      }
      const c = yield* takeClaim(build, agent, branch, ready, on, flag("--from")).pipe(
        Effect.catchTag("ClaimTaken", (e) => Effect.fail(new Refused({ rule: "claim", message: e.message }))));
      console.log(`claimed ${c.build} for ${c.agent} on ${c.branch} at ${c.claimed_at}`);
      console.log(`  every commit carries the trailer "Claim: ${c.build} ${c.agent}"; push at least once a day or the claim expires`);
      return;
    }
    if (command === "release") {
      const agent = flag("--agent"), person = flag("--person");
      const by: Releaser | null = agent ? { kind: "agent", agent } : person ? { kind: "person", person } : null;
      if (!by) return yield* usage("release names who lets the claim go: --agent <harness>:<id> or --person <name>");
      console.log((yield* releaseClaim(build, by, on)) ? `released ${build}` : `${build} has no claim`);
      return;
    }
    return yield* usage(`unknown command "${command}"`);
  });
  await runMain(program.pipe(Effect.provide(ClaimRefsGit(root))));
}
