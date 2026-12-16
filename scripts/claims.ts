// Claims: one agent per build (D11). An agent holds a build's claim before it writes code for it, so agents in
// different harnesses (Claude Code, Hermes, Grok, a local model) never build the same thing. The claim is the git ref
// `refs/claims/<build id>` on GitHub; its commit holds `claim.json`. The rules are pure, in
// packages/naive/src/engine/kinds/claim.ts; this module is the program around them, over one port.
//
//   node scripts/claims.ts take <build> --agent <harness>:<session> --branch <branch>
//   node scripts/claims.ts release <build> --agent <harness>:<session> | --person <name>
//   node scripts/claims.ts list
//   node scripts/claims.ts expire                     the expiry job: deletes every expired claim
//
// The port, ClaimRefs, has no "update": a claim is created once and deleted once. Its git implementation creates the
// ref with a create-only push (`git push --force-with-lease=refs/claims/<b>: origin <sha>:refs/claims/<b>`, the empty
// expected value meaning "must not exist"), so when two agents race one push is rejected. That is what the model's
// NeverStolen needs (docs/master/models/claim/noatomic.cfg): reading the list first and then writing is the bug.
// The last push time comes from GitHub's repository activity API, never from a commit date or an agent's clock.
//
// Not built: this is the skeleton of build spec d11-claims. ClaimRefsMemory is written (it is the tests' double and
// fixes the port's meaning); ClaimRefsGit, the four programs and the entry point are the builder's.

import { Context, Data, Effect, Layer } from "effect";
import { CannotRun, Refused } from "../packages/naive/src/core/effect/errors.ts";
import type { Instant } from "../packages/naive/src/platform/graph/machine.ts";
import type { ChecksState, Claim, CommitClaims, PullState, Releaser } from "../packages/naive/src/engine/kinds/claim.ts";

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

/** Claim refs on GitHub, through git and `gh api` started by NaiveProcess. Not built. */
export const ClaimRefsGit = (root: string): Layer.Layer<"naive/ClaimRefs"> => {
  void root;
  return Layer.effect(ClaimRefs, Effect.die("not built: ClaimRefsGit (build spec d11-claims)"));
};

/**
 * Takes a build's claim for `agent` on `branch` at `on`. `ready` is the build's readiness state from the preflight's
 * rule. Refused (rule `claim`) by refuseTake; ClaimTaken when another agent's push won the race. Taking again what the
 * same agent already holds on the same branch answers that claim, so a retried take never fails on itself.
 */
export const takeClaim = Effect.fn("claims.take")(function* (
  build: string, agent: string, branch: string, ready: string, on: Instant,
): Effect.fn.Return<Claim, ClaimTaken | Refused | CannotRun, "naive/ClaimRefs"> {
  void build; void agent; void branch; void ready; void on;
  return yield* Effect.die("not built: takeClaim (build spec d11-claims)");
});

/** Lets a claim go when mayRelease allows it; Refused (rule `claim`) otherwise. */
export const releaseClaim = Effect.fn("claims.release")(function* (
  build: string, by: Releaser, on: Instant,
): Effect.fn.Return<void, Refused | CannotRun, "naive/ClaimRefs"> {
  void build; void by; void on;
  return yield* Effect.die("not built: releaseClaim (build spec d11-claims)");
});

/** The expiry job: deletes every claim whose state at `on` is expired, and answers their builds. */
export const expireClaims = Effect.fn("claims.expire")(function* (on: Instant): Effect.fn.Return<readonly string[], CannotRun, "naive/ClaimRefs"> {
  void on;
  return yield* Effect.die("not built: expireClaims (build spec d11-claims)");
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
  void builds; void paths; void head; void hold; void on;
  return yield* Effect.die("not built: claimCheck (build spec d11-claims)");
});

/** Generated files every build may regenerate: never overlap. Pure. */
export const SHARED_OUTPUTS: readonly string[] = [
  "docs/reference/RULE_MAP.md",
  "packages/naive/src/checks/graph-coverage.json",
  "packages/naive/src/records/types/records.d.ts",
  "packages/naive/src/engine/kinds/blocks.ts",
  "doc-claims.lock.json",
];
