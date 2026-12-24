// Every node's own state as a fold of its lines, and how a fold goes on from an earlier one. A fold of a prefix may be
// kept and read again under four keys, and dropping any one of them gives a wrong answer (models/graph-propagation,
// Cache.tla): the prefix itself, by the hash its last line chains; the table of the node's kind; the clock, from the time
// it was folded at until the first timer it held back; and the people whose words it holds, none of them erased since. Pure.

import { answersFrom } from "../machine/index.ts";
import { parseNodeId, type FiredTimer, type Instant, type KindId, type NodeId, type NodeState, type Occurrence } from "../machine/machine.ts";
import { grow, NO_TREE, type Grown } from "../ports/timeline-proofs.ts";
import type { Line } from "../ports/timeline.ts";
import type { Change } from "./payload-parts.ts";
import { actorOf, payloadOf, type Model } from "./world.ts";

/** A line's payload, one change per event, and "erased" for one whose key was destroyed. */
export type Opens = (l: Line) => readonly (Change | null | "erased")[];
/** The person each part of a line was sealed for, null for one that is about nobody. */
export type Whose = (l: Line) => readonly (string | null)[];
/** One event of one line: its sequence, and which event of its envelope. */
export type Place = readonly [seq: number, index: number];
/** One node after its lines, with every timer due by the fold's clock fired. */
export interface Folding {
  /** Null for a kind this model does not have. */
  readonly state: NodeState<string, unknown> | null;
  /** Whom its last line about anybody was sealed for. */
  readonly whose: string | null;
  /** Everybody whose words were opened into it. Once one of them is erased this is another state. */
  readonly holds: readonly string[];
  /** A part of it that nobody can read any more. */
  readonly wordless: boolean;
  /** A line of it could not be replayed. */
  readonly broken: boolean;
  /** The table its kind had. "" for a kind this model does not have. */
  readonly machine: string;
  /** The first timer the fold held back. At that time and after, another timer has fired and this is another state. */
  readonly owed: Instant | null;
  readonly count: number;
  readonly last: Place;
  /** Every timer that fired, each with the node's last line before it. */
  readonly fired: readonly (FiredTimer & { readonly place: Place })[];
}
export interface Folded {
  /** The last line folded, and its hash, which names every line up to it. */
  readonly through: number;
  readonly head: string | null;
  readonly clock: Instant;
  /** In the order each was first written of. */
  readonly nodes: ReadonlyMap<NodeId, Folding>;
  /** The tree over the lines folded, so a receipt hashes only what came after. */
  readonly tree: Grown;
}
/** What a fold still has to do: which nodes stand, and which events are folded onto what. */
export interface FoldPlan {
  readonly next: Omit<Folded, "nodes">;
  readonly order: readonly NodeId[];
  readonly stands: ReadonlyMap<NodeId, Folding>;
  readonly again: ReadonlyMap<NodeId, { readonly from: Folding | null; readonly events: readonly { readonly line: Line; readonly index: number }[] }>;
}

/** Whether a fold is of the first of these lines, which start at the timeline's first. */
export const isPrefix = (held: Folded, lines: readonly Line[]): boolean => held.head === (lines[held.through - 1]?.hash ?? null);

/** Which nodes of `held` still stand at `at` over these lines, which start at the timeline's first, and what to fold for the rest. `erased` is everyone erased so far. */
export const planFold = (held: Folded | null, lines: readonly Line[], model: Pick<Model, "kinds">, at: Instant, erased: ReadonlySet<string> = new Set()): FoldPlan => {
  const had = held && isPrefix(held, lines) && held.clock <= at ? held : null, through = had?.through ?? 0;
  const machineOf = (id: NodeId): string => model.kinds.get(parseNodeId(id)!.kind)?.machine ?? "";
  const eventsOf = (some: readonly Line[], wanted: (id: NodeId) => boolean) => {
    const out = new Map<NodeId, { line: Line; index: number }[]>();
    for (const line of some) if (line.outcome._tag === "moved") for (const [index, e] of line.envelope.events.entries()) {
      const id = e.node as NodeId;
      if (!wanted(id)) continue;
      const has = out.get(id);
      if (has) has.push({ line, index }); else out.set(id, [{ line, index }]);
    }
    return out;
  };
  const added = eventsOf(lines.slice(through), () => true);
  const stands = new Map<NodeId, Folding>(), again = new Map<NodeId, FoldPlan["again"] extends ReadonlyMap<NodeId, infer V> ? V : never>(), whole = new Set<NodeId>();
  for (const [id, was] of had?.nodes ?? []) {
    const events = added.get(id), machine = machineOf(id), good = was.machine === machine && (was.owed === null || at < was.owed) && !was.holds.some((who) => erased.has(who));
    if (good && !events) stands.set(id, was);
    // The state is after the timers due by its clock. A line recorded before then comes before them, and one under another
    // table is stepped under that table, so neither is folded onto it.
    else if (good && was.state && events!.every(({ line, index }) => line.recordedAt >= had!.clock && line.tableVersions[index] === machine)) again.set(id, { from: was, events: events! });
    else whole.add(id);
  }
  for (const [id, events] of added) if (!had?.nodes.has(id)) again.set(id, { from: null, events });
  if (whole.size) for (const [id, events] of eventsOf(lines, (x) => whole.has(x))) again.set(id, { from: null, events });
  return {
    next: { through: lines.length, head: lines.at(-1)?.hash ?? null, clock: at, tree: grow(had?.tree ?? NO_TREE, lines.slice(through)) },
    order: [...new Set([...(had?.nodes.keys() ?? []), ...added.keys()])], stands, again,
  };
};
/** The lines a plan reads the payloads of. */
export const linesToOpen = (plan: FoldPlan): readonly Line[] => [...new Set([...plan.again.values()].flatMap(({ events }) => events.map((e) => e.line)))];

/** Does what a plan says. With `until`, each node stops at its own time and one with none is left out. */
export const fold = (plan: FoldPlan, opened: Opens, { kinds }: Pick<Model, "kinds">, whose: Whose = () => [], until?: ReadonlyMap<string, Instant>): Folded => {
  const changes = new Map<Line, ReturnType<Opens>>();
  const changesOf = (l: Line) => { const had = changes.get(l) ?? opened(l); changes.set(l, had); return had; };
  const folded = (id: NodeId): Folding => {
    const { from, events } = plan.again.get(id)!, kind = kinds.get(parseNodeId(id)!.kind), clock = until?.get(id) ?? plan.next.clock;
    let sealedFor = from?.whose ?? null, wordless = from?.wordless ?? false;
    const holds = new Set(from?.holds);
    const log = events.map(({ line: l, index }): Occurrence => {
      const e = l.envelope.events[index]!, moved = l.outcome._tag === "moved" ? l.outcome.events[index]! : null, table = l.tableVersions[index]!;
      const change = changesOf(l)[index], erased = change === "erased", who = whose(l)[index] ?? null;
      if (who !== null) { sealedFor = who; if (!erased) holds.add(who); }
      if (erased) wordless = true;
      return {
        node: id, kind: e.event, payload: payloadOf(kinds.get(e.kind as KindId)?.versions.get(table), e.event, erased ? null : change), ...(erased ? { erased } : {}), actor: actorOf(l.envelope), at: l.recordedAt as Instant, override: null, table,
        guards: answersFrom(moved!),
        timers: moved!.timers.map((t) => ({ timer: t.timer, due: new Date(t.due).toISOString() as Instant })),
      };
    });
    const places = events.map(({ line, index }): Place => [line.seq, index]), count = (from?.count ?? 0) + places.length, last = places.at(-1)!;
    const machine = kind?.machine ?? "", now = kind?.replayRaw?.(log, clock, from?.state ?? undefined);
    const people = { whose: sealedFor, holds: [...holds], wordless };
    if (!now) return { state: null, ...people, broken: true, machine, owed: null, count, last, fired: [] };
    return {
      state: now.state, ...people, broken: (from?.broken ?? false) || now.anomalies.length > 0, machine, count, last,
      owed: [from?.owed ?? null, now.owed].filter((d) => d !== null).sort()[0] ?? null,
      // No timer runs before a node's first line, because no event enters its first state.
      fired: [...from?.fired ?? [], ...now.fired.map((f) => ({ ...f, before: f.before + (from?.count ?? 0), place: places[f.before - 1] ?? from!.last }))],
    };
  };
  return { ...plan.next, nodes: new Map(plan.order.filter((id) => !until || until.has(id)).map((id) => [id, plan.stands.get(id) ?? folded(id)] as const)) };
};
