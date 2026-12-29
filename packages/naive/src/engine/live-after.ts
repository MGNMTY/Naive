// What waits to go live, and for what (EE-700). A strategy document may be drafted at any time, and only making it live
// waits for the test plan, the pre-registration of EE-220. The wait is said here, once, for each record type: the router
// asks it when a write would make a record live (notLiveYet in prerequisites.ts), and no process waits for the test plan as a whole
// (requireProblems in prerequisites.ts). Only Strategy's documents wait (EE-714).
//
// Not here, because they never wait: a bet, an interview, feedback, a test of an idea, a price or a solution, and buying or
// selling a company (EE-700). Nor a goal, a requirement, a customer profile, the problem or the constraints: other functions
// write them, or Discovery wants them beside the test plan, not after it. This file is the list alone and reads nothing.

/** The test plan: a pre-registration (EE-220). */
export const PRE_REGISTRATION = "strategy/pre-registration";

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
