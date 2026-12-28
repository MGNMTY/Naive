// What waits to go live, and for what (EE-700). A strategy document may be drafted at any time, and only making it live
// waits for the test plan, the pre-registration of EE-220. The wait is said here, once, for each record type: the router
// asks it when a write would make a record live (router/gate-hooks.ts), and no process waits for the test plan as a whole
// (requireProblems in prerequisites.ts). Only Strategy's documents wait (EE-714).
//
// Not here, because they never wait: a bet, an interview, feedback, a test of an idea, a price or a solution, and buying or
// selling a company (EE-700). Nor a goal, a requirement, a customer profile, the problem or the constraints: other functions
// write them, or Discovery wants them beside the test plan, not after it.

import { Effect } from "effect";
import type { NaiveError } from "../core/effect/errors.ts";
import { programFacts } from "./agents/function-spec.ts";
import { gatherFacts, judge, PRE_REGISTRATION, prerequisiteConfig, writersOf } from "./prerequisites.ts";
import type { Missing, Requirement } from "./prerequisites.ts";
import { programKeyOf } from "./program/facts.ts";
import { functionsOf } from "./research-programs.ts";

/**
 * What a record type waits for before a record of it goes live. `open_at` is the status in which a record of it is only
 * proposed, for a type that has one: then, or with no status yet, it is not live and does not wait.
 */
export type LiveWait = { readonly after: string; readonly decision: string; readonly says: string; readonly open_at?: string };

/** What would prove an idea wrong is written down before the strategy that rests on it is settled. */
const TEST_PLAN: LiveWait = { after: PRE_REGISTRATION, decision: "EE-700", says: "what would prove the idea wrong is written down before the strategy documents are settled" };

/** Every record type that waits to go live. A folder and Postgres both read it. */
export const LIVE_AFTER: Readonly<Record<string, LiveWait>> = {
  mission: TEST_PLAN,
  vision: TEST_PLAN,
  values: TEST_PLAN,
  "value-proposition": TEST_PLAN,
  "business-model": TEST_PLAN,
  swot: TEST_PLAN,
  "strategic-initiative": { ...TEST_PLAN, open_at: "proposed" },
};

/** What a record type waits for, or null. Pure. */
export const liveWaitOf = (record: string): LiveWait | null => LIVE_AFTER[record] ?? null;

/** A wait that is not over: what is waited for, what is missing, and the sentence a person reads. */
export type NotLiveYet = { readonly wait: LiveWait; readonly missing: readonly Missing[]; readonly why: string };

/**
 * Whether a record of this type may go live in this business now: null when it may. It waits only where Strategy is
 * switched on, and not where a person of the business took the wait off a process that writes it, under `prerequisites`
 * in naive.config.json (EE-217). It fails closed, as the prerequisites do.
 */
export const notLiveYet = Effect.fn("notLiveYet")(function* (dir: string, { record, body, route, table }: { readonly record: string; readonly body: unknown; readonly route: string; readonly table?: string | undefined }): Effect.fn.Return<NotLiveYet | null, NaiveError, "kernel/Files"> {
  const wait = liveWaitOf(record);
  if (!wait || !functionsOf(dir).includes("strategy")) return null;
  if (wait.open_at !== undefined && [undefined, null, wait.open_at].includes((body as { status?: string | null } | null)?.status)) return null;
  const writers = writersOf(route, table);
  // A settings file may still name an old workflow key, read as the program it became.
  const own = Object.entries((yield* prerequisiteConfig(dir))?.workflows ?? {}).filter(([id]) => writers.includes(programKeyOf(programFacts(), id)));
  const off = new Set(own.flatMap(([, e]) => e.off ?? []));
  const needs: readonly Requirement[] = [{ kind: "record", ref: wait.after }];
  const { met, missing } = judge(needs, yield* gatherFacts(dir, needs), off);
  if (met) return null;
  return { wait, missing, why: `${route} may be drafted at any time, but it goes live only once there is a test plan, and the test plan is missing: ${missing.map((m) => m.why).join("; ")} (${wait.decision})` };
});
