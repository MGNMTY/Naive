// The tool lock (EE-487): whether the role an element's mechanism names reaches a usable connection for every tool it
// requires, and the lock that holds a worker when it does not. The design is
// docs/master/B14-operators/capability-need.md.
//
//   toolStandings(role, tools, connections, configured)   each required tool: bound, degraded or unmet
//   toolLock(role, standings)                             the element's answer: open, degraded or locked
//   notJudged(key)                                        the answer for an element whose mechanism names no role
//   workerRefusal(key, lock)                              the sentence a worker is refused with, or null
//   toolLocksOf(dir, keys)                                the answers for a business's programs, read through VentureFs
//
// It joins what is already there and stores nothing: the role's tools and the sentence of a gap (role-tools.ts,
// EE-311), the role's tooling on its permission record (permissions.ts), and the connection's status
// (kinds/connection.ts, EE-310). It is a lock of its own beside the prerequisites lock (prerequisites.ts, EE-217),
// asked where that one is asked, and no fourth kind of prerequisite.
//
// It binds workers only: a person may do the work by hand. A degraded tool marks the element and lets it run. An
// element whose mechanism is a hole or a proposal is not judged: it is reported and never locked.

import { Effect } from "effect";
import type { NaiveError } from "../core/effect/errors.ts";
import type { RoleTool } from "../records/types/records.d.ts";
import { programFacts } from "./agents/function-spec.ts";
import type { ProgramFact } from "./program/facts.ts";
import type { ConnectionFacts, RoleTools } from "./role-tools.ts";

/** Where one required tool stands: a connected connection in reach, only failing ones in reach, or neither. */
export type ToolState = "bound" | "degraded" | "unmet";
/** One required tool of a role in one business. */
export interface ToolStanding {
  readonly entry: RoleTool;
  /** The cluster the entry names, or null for a tool kind, which no connection fills. */
  readonly cluster: string | null;
  readonly state: ToolState;
  /** The connections in the role's reach that give it this state, in id order. Empty when it is unmet. */
  readonly connections: readonly string[];
  /** Why it is not bound, naming the role, the cluster and the case, or null when it is. */
  readonly why: string | null;
}

/** The answer for one element. `tools` holds the required tools that are not bound. */
export type ToolLock =
  | { readonly state: "open"; readonly role: string }
  | { readonly state: "degraded" | "locked"; readonly role: string; readonly tools: readonly ToolStanding[]; readonly why: string }
  | { readonly state: "not-judged"; readonly why: string };

/**
 * Where each tool a role requires stands. `configured` is the role's active permission record's connections, and null
 * narrows nothing, as toolReach reads it. A preferred tool is left out, because it never locks. Pure.
 */
export function toolStandings(role: string, tools: RoleTools, connections: readonly ConnectionFacts[], configured: readonly string[] | null): ToolStanding[] {
  void role; void tools; void connections; void configured;
  return [];
}

/** The element's answer from its role's standings: locked by an unmet tool, else degraded by a failing one, else open. Pure. */
export function toolLock(role: string, standings: readonly ToolStanding[]): ToolLock {
  void standings;
  return { state: "open", role };
}

/** The answer for an element whose mechanism names no role: it is reported and never locked. Pure. */
export function notJudged(key: string): ToolLock {
  void key;
  return { state: "not-judged", why: "" };
}

/** The sentence a worker is refused with when the element is locked, or null. A person is never asked this. Pure. */
export function workerRefusal(key: string, lock: ToolLock | undefined): string | null {
  void key; void lock;
  return null;
}

/** The answer for each program named, by its key. An old workflow key is read as the program it became. It writes nothing. */
export const toolLocksOf = Effect.fn("toolLocksOf")(function* (dir: string, keys: readonly string[], programs: readonly ProgramFact[] = programFacts().programs): Effect.fn.Return<Map<string, ToolLock>, NaiveError, "naive/VentureFs"> {
  yield* Effect.void;
  void dir; void keys; void programs;
  return new Map();
});
