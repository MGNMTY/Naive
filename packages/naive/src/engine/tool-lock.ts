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
import { loadRoles } from "../roles/roles.ts";
import { statusOf } from "./kinds/connection.ts";
import { toolingOf } from "./permissions.ts";
import { programKeyOf } from "./program/facts.ts";
import type { ProgramFact } from "./program/facts.ts";
import { readProgramFacts } from "./program/read-facts.ts";
import { readConnections, toolFills, toolGaps, toolReach, toolsOf } from "./role-tools.ts";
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
  const reach = toolReach(toolFills({ required: tools.required, preferred: [] }, connections), configured);
  const failing = new Set(connections.filter((c) => statusOf(c.status) === "failing" && (configured === null || configured.includes(c.id))).map((c) => c.id));
  return reach.map((e): ToolStanding => {
    const base = { entry: e.entry, cluster: e.cluster };
    if (e.filled) return { ...base, state: "bound", connections: e.usable, why: null };
    const down = e.connections.filter((id) => failing.has(id));
    if (down.length) return { ...base, state: "degraded", connections: down, why: `${role} requires capability cluster ${e.cluster}, and its connection${down.length === 1 ? "" : "s"} ${down.join(", ")} ${down.length === 1 ? "is" : "are"} failing` };
    // A failing connection outside the role's tooling is that case, as a connected one there is, and not one a person has still to connect.
    const outside = e.connected.length ? [] : e.connections.filter((id) => connections.some((c) => c.id === id && statusOf(c.status) === "failing"));
    return { ...base, state: "unmet", connections: [], why: toolGaps(role, [{ ...e, connected: [...e.connected, ...outside] }])[0] ?? null };
  });
}

/** The element's answer from its role's standings: locked by an unmet tool, else degraded by a failing one, else open. Pure. */
export function toolLock(role: string, standings: readonly ToolStanding[]): ToolLock {
  const tools = standings.filter((s) => s.state !== "bound");
  if (!tools.length) return { state: "open", role };
  return { state: tools.some((s) => s.state === "unmet") ? "locked" : "degraded", role, tools, why: tools.map((s) => s.why).join("; ") };
}

/** The answer for an element whose mechanism names no role: it is reported and never locked. Pure. */
export function notJudged(key: string): ToolLock {
  return { state: "not-judged", why: `the mechanism of ${key} names no role yet, so nothing says which tools it needs` };
}

/** The sentence a worker is refused with when the element is locked, or null. A person is never asked this. Pure. */
export function workerRefusal(key: string, lock: ToolLock | undefined): string | null {
  return lock?.state === "locked" ? `${key} is locked for workers: ${lock.why}. A person connects the tool or widens the role's tooling, or does the work by hand` : null;
}

/** The answer for each program named, by its key. An old workflow key is read as the program it became. It writes nothing. */
export const toolLocksOf = Effect.fn("toolLocksOf")(function* (dir: string, keys: readonly string[], programs?: readonly ProgramFact[]): Effect.fn.Return<Map<string, ToolLock>, NaiveError, "naive/VentureFs"> {
  const facts = yield* readProgramFacts();
  const byKey = new Map((programs ?? facts.programs).map((p) => [p.key, p] as const));
  const asked = keys.flatMap((key) => { const p = byKey.get(programKeyOf(facts, key)); return p ? [{ key, role: p.mechanism }] : []; });
  const out = new Map(asked.map(({ key }) => [key, notJudged(key)] as const));
  if (asked.every(({ role }) => role === undefined)) return out;
  const known = loadRoles(dir), connections = yield* readConnections(dir), byRole = new Map<string, ToolLock>();
  for (const { key, role } of asked) {
    if (role === undefined || !known.has(role)) continue;
    const lock = byRole.get(role) ?? toolLock(role, toolStandings(role, yield* toolsOf(role, dir), connections, (yield* toolingOf(dir, role)).connections));
    byRole.set(role, lock);
    out.set(key, lock);
  }
  return out;
});
