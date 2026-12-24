// A claim as a node kind (D11, "Claims: one agent per build"): which agent holds a build, so two agents in different
// harnesses never build the same thing. The claim itself is a git ref on GitHub, `refs/claims/<build id>`, whose
// commit holds one file, `claim.json` (the `Claim` below). Like the build it has no events here: its state is derived
// on every read from what GitHub says, and never stored.
//
// The rule, first match wins:
//   1. the claim's pull request merged, or the ref is gone                                 released
//   2. 24 hours or more since the last push to the claim's branch (or since claimed_at
//      when nothing was pushed), read from GitHub's push time, never an agent's clock     expired
//   3. a pull request from the claim's branch is open                                     building
//   4. otherwise                                                                          claimed
// A pull request closed without merge leaves the claim `claimed` (rule 4).
//
// The rules an agent meets before it holds a claim (`refuseTake`), the ones for letting it go (`mayRelease`) and the
// merge check the preflight runs (`claimGate`) are pure and live here too, so the model's two invariants are tested on
// plain values: NeverStolen (docs/master/daedalus/models/claim/noatomic.cfg) and NoOverlap (noguard.cfg).
//

import { Schema } from "effect";
import { none } from "../../../../kernel/src/machine/kind-aspects.ts";
import type { DerivedKind, EdgeKind, Effective, Instant, KindId, RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import { describe } from "../../../../kernel/src/machine/machine.ts";

export const STATES = ["claimed", "building", "expired", "released"] as const;
export type ClaimState = typeof STATES[number];

/** The most claims one agent holds at once (Torian 2026-12-16 04:33Z). */
export const CAP = 3;
/** How long a claim lives after the last push to its branch, in milliseconds. */
export const TTL_MS = 24 * 60 * 60 * 1000;
/** Where claims live on GitHub. */
export const CLAIM_REF_PREFIX = "refs/claims/";

/** `claim.json`, the one file in the commit a claim ref points at. `agent` is `<harness>:<session or run>`. */
export const Claim = Schema.Struct({
  build: Schema.String,
  agent: Schema.String,
  harness: Schema.String,
  branch: Schema.String,
  claimed_at: Schema.String,
  /** The branch of an expired claim this one continues, when the agent picks up half-finished work. */
  from: Schema.optional(Schema.String),
});
export type Claim = typeof Claim.Type;

/** A pull request from the claim's branch, as GitHub reports it. */
export type PullState = "none" | "open" | "closed" | "merged";
/** The required checks and the verifier on the pull request's head: red when any failed or the verifier said FAIL. */
export type ChecksState = "none" | "pending" | "green" | "red";

/** What the rule reads: the claim (null when the ref is gone), the last push GitHub saw on its branch, and its PR. */
export interface ClaimFacts {
  readonly claim: Claim | null;
  readonly last_push: Instant | null;
  readonly pull: PullState;
  /** Absent reads as "none". */
  readonly checks?: ChecksState;
}

/** Why a claim is in its state: the rule that matched, and when it expires (null once released). */
export interface ClaimData {
  readonly rule: 1 | 2 | 3 | 4;
  readonly expires_at: Instant | null;
  /** A building claim whose checks are red: the holder owes a fix, and roadmap state shows it as failing. */
  readonly failing: boolean;
}

/** The rule, pure: the first match of the four above, at time `on`. */
export function claimState(facts: ClaimFacts, on: Instant): { readonly s: ClaimState; readonly data: ClaimData } {
  if (!facts.claim || facts.pull === "merged") return { s: "released", data: { rule: 1, expires_at: null, failing: false } };
  const expires_at = new Date(Date.parse(facts.last_push ?? facts.claim.claimed_at) + TTL_MS).toISOString() as Instant;
  if (Date.parse(on) >= Date.parse(expires_at)) return { s: "expired", data: { rule: 2, expires_at, failing: false } };
  if (facts.pull === "open") return { s: "building", data: { rule: 3, expires_at, failing: facts.checks === "red" } };
  return { s: "claimed", data: { rule: 4, expires_at, failing: false } };
}

const isClaim = Schema.is(Claim);
const PULLS: readonly string[] = ["none", "open", "closed", "merged"] satisfies readonly PullState[];
const CHECKS: readonly string[] = ["none", "pending", "green", "red"] satisfies readonly ChecksState[];

/** Reads the edges into ClaimFacts: `requires` to the ref node (own.data is `{ claim, last_push }`), `relates` to the
 *  pull request node (own.s is its PullState). Pure. */
export function factsFromEdges(depends: (edge: EdgeKind) => readonly Effective[]): ClaimFacts {
  const ref = depends("requires")[0]?.own.data;
  const pr = depends("relates")[0]?.own;
  const field = (data: unknown, key: string): unknown => (typeof data === "object" && data !== null ? (data as Record<string, unknown>)[key] : undefined);
  const claim = field(ref, "claim");
  const last_push = field(ref, "last_push");
  const checks = field(pr?.data, "checks");
  return {
    claim: isClaim(claim) ? claim : null,
    last_push: typeof last_push === "string" ? last_push as Instant : null,
    pull: pr && PULLS.includes(pr.s) ? pr.s as PullState : "none",
    ...(typeof checks === "string" && CHECKS.includes(checks) ? { checks: checks as ChecksState } : {}),
  };
}

/** A claim that is live now: its ref exists and its state is claimed or building. */
export interface LiveClaim {
  readonly claim: Claim;
  readonly state: ClaimState;
}

/**
 * Why a take is refused. `taken` is checked here for a clear message; the create-only push is what makes it safe.
 * The same agent taking the same build on the same branch again is not refused: a take retried after a lost answer
 * must not fail on its own claim (gap row 6).
 */
export type TakeRefusal =
  | { readonly reason: "taken"; readonly by: string }
  | { readonly reason: "cap"; readonly held: readonly string[] }
  | { readonly reason: "not-ready"; readonly state: string }
  | { readonly reason: "stacked"; readonly on: string; readonly by: string };

/**
 * Whether `agent` may take `build` on `branch`, pure. `live` is every live claim, `ready` the build's readiness state
 * from the preflight's rule (only `ready` may be claimed), and `follows` the builds this one comes after that have not
 * merged: when another agent holds one of them, the take is `stacked` (a stack belongs to one agent). Checked in the
 * order taken, cap, stacked, not-ready. Null when the take may go ahead.
 */
export function refuseTake(build: string, agent: string, branch: string, live: readonly LiveClaim[], ready: string,
  follows: readonly string[] = []): TakeRefusal | null {
  const had = live.find((l) => l.claim.build === build);
  if (had && (had.claim.agent !== agent || had.claim.branch !== branch)) return { reason: "taken", by: had.claim.agent };
  const held = live.filter((l) => l.claim.agent === agent && l.claim.build !== build).map((l) => l.claim.build);
  if (held.length >= CAP) return { reason: "cap", held };
  for (const on of follows) {
    const other = live.find((l) => l.claim.build === on && l.claim.agent !== agent);
    if (other) return { reason: "stacked", on, by: other.claim.agent };
  }
  if (ready !== "ready") return { reason: "not-ready", state: ready };
  return null;
}

/** The refusal as one line for a person or an agent to read. Pure. */
export function refusalMessage(build: string, r: TakeRefusal): string {
  switch (r.reason) {
    case "taken": return `build ${build} is claimed by ${r.by}`;
    case "cap": return `the agent already holds ${r.held.length} claims (${r.held.join(", ")}), the most one agent holds at once`;
    case "stacked": return `build ${build} follows ${r.on}, which ${r.by} holds: a stack belongs to one agent`;
    case "not-ready": return `build ${build} is not ready (its state is ${r.state})`;
  }
}

/** Who asks to let a claim go. */
export type Releaser =
  | { readonly kind: "agent"; readonly agent: string }
  | { readonly kind: "person"; readonly person: string }
  | { readonly kind: "expiry" };

/** Whether `by` may delete the claim, pure: its holder or a person any time, the expiry job only once it is expired,
 *  any other agent never (the model's NeverStolen). */
export function mayRelease(by: Releaser, claim: Claim, state: ClaimState): boolean {
  switch (by.kind) {
    case "agent": return by.agent === claim.agent;
    case "person": return true;
    case "expiry": return state === "expired";
  }
}

/** What the merge check reads about one change. */
export interface GateInput {
  /** The build ids the change's build records name. */
  readonly builds: readonly string[];
  /** The paths the change touches. */
  readonly paths: readonly string[];
  /** The builds whose claim branch contains the change's head commit: the change is that claim's work. */
  readonly mine: ReadonlySet<string>;
  /** The pull request carries the `hold` label, which a person sets: the check passes. */
  readonly hold: boolean;
  /** Each commit of the change with the values of its `Claim:` trailers (`<build> <agent>`). */
  readonly commits: readonly CommitClaims[];
}

/** One commit and its `Claim:` trailer values, e.g. `Claim: b1 claude:s1` gives `["b1 claude:s1"]`. */
export interface CommitClaims {
  readonly sha: string;
  readonly claims: readonly string[];
}

/** The trailer a commit of a claimed build carries, so git history names the agent that built it. Pure. */
export const claimTrailer = (claim: Claim): string => `Claim: ${claim.build} ${claim.agent}`;

/** Another live claim, with the paths its branch changes against main. */
export interface OtherClaim extends LiveClaim {
  readonly paths: readonly string[];
}

/** A claim that still holds its build. */
export const isLive = (s: ClaimState): boolean => s === "claimed" || s === "building";

/** A docs page, never overlap. The caller's `shared` adds the rest of the docs paths (packages/daedalus/scripts/ci-paths.ts). */
const docsPage = (p: string): boolean => p.endsWith(".md") || p.endsWith(".mdx");

/**
 * The preflight's claim check, pure: the lines that fail it, empty when it passes. A change fails when a build it
 * names has no live claim, is held by a claim whose branch does not contain the change, has expired, when a commit
 * has no `Claim:` trailer or one that does not match the claim (`claimTrailer`), or when it touches a path that
 * another live claim's branch also changes. Docs paths and `shared` paths (generated files every build regenerates)
 * never count as overlap. The trailer is a second check, for mistakes, read only for builds in `mine`: the proof is
 * the commit on the claim's branch, because a trailer is text any agent can write. One line per failure, in the order
 * builds, then trailers, then paths.
 */
export function claimGate(input: GateInput, claims: ReadonlyMap<string, LiveClaim>, others: readonly OtherClaim[],
  shared: (path: string) => boolean): string[] {
  if (input.hold) return [];
  const out: string[] = [];
  for (const b of input.builds) {
    const c = claims.get(b);
    if (!c || c.state === "released") out.push(`build ${b} is not claimed`);
    else if (c.state === "expired") out.push(`build ${b}: the claim by ${c.claim.agent} expired`);
    else if (!input.mine.has(b)) out.push(`build ${b} is claimed by ${c.claim.agent}`);
  }
  const held = new Map([...input.mine].flatMap((b) => { const c = claims.get(b); return c && isLive(c.state) ? [[b, c.claim.agent] as const] : []; }));
  if (held.size > 0) {
    for (const commit of input.commits) {
      if (commit.claims.length === 0) { out.push(`commit ${commit.sha} has no Claim trailer`); continue; }
      for (const value of commit.claims) {
        const [build = "", agent = ""] = value.trim().split(/\s+/);
        const holder = held.get(build);
        if (holder !== undefined && holder !== agent) out.push(`commit ${commit.sha} says Claim: ${value.trim()}, but ${build} is claimed by ${holder}`);
      }
    }
  }
  for (const p of input.paths) {
    if (docsPage(p) || shared(p)) continue;
    for (const o of others) if (isLive(o.state) && o.paths.includes(p)) out.push(`path ${p} is also changed by build ${o.claim.build}, claimed by ${o.claim.agent}`);
  }
  return out;
}


/** One line per live claim for the roadmap state report: build, agent, state, until when, and ", failing" when the
 *  holder's pull request is red. Pure. */
export function claimLines(claims: readonly { readonly claim: Claim; readonly state: ClaimState; readonly data: ClaimData }[]): string[] {
  return claims.filter((c) => isLive(c.state)).map((c) =>
    `${c.claim.build}  ${c.state} by ${c.claim.agent} until ${c.data.expires_at}${c.data.failing ? ", failing" : ""}`);
}

export const claimKind: DerivedKind<ClaimState, ClaimData> = {
  id: "claim" as KindId,
  source: "edges",
  visibility: none("undecided"),
  states: {
    claimed: { stage: "open" }, building: { stage: "open" },
    expired: { stage: "done" }, released: { stage: "done" },
  },
  reads: ["requires", "relates"],
  after: [],
  derive: (depends, on) => claimState(factsFromEdges(depends), on),
};

/** The kinds this module offers the registry, described. */
export const REGISTERED: readonly RegisteredKind[] = [describe(claimKind)];
