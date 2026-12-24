// What one reader sees of a model. A node, its history and each narrower field has an audience its kind names, and
// everything a read gives goes through `sightOf`, so nothing a reader may not read is hinted at by what they may.

import { valuesAt } from "./field-path.ts";
import { causeKey, parseNodeId, type Audience, type Cause, type KindId, type NodeId, type NodeState } from "../machine/machine.ts";
import { heavier } from "../machine/propagate.ts";
import { actorOf, payloadOf } from "./world.ts";
import type { Change } from "./payload-parts.ts";
import type { Envelope } from "../ports/timeline.ts";
import type { Model, World } from "./world.ts";

/** Who reads, as the host proved them. `roles` are the product's own words, given by the host. */
export interface Reader { readonly actor: string; readonly as: Envelope["entryclass"]; readonly roles?: readonly string[] }
export interface Sight {
  /** Whether they may read the node as it stands, or as it would stand with this data if nobody wrote it yet. */
  readonly node: (id: string, proposed?: unknown) => boolean;
  /** Whether they may read all a node says, each narrower field too. */
  readonly whole: (id: string, proposed?: unknown) => boolean;
  readonly history: (id: string) => boolean;
  /** What a node says, without the fields that are not theirs. */
  readonly data: (id: string, data: unknown) => Readonly<Record<string, unknown>>;
  /** The harm stays, because the node's standing shows it. What a hidden node is called does not. */
  readonly causes: (causes: readonly Cause[]) => readonly Cause[];
}
const HIDDEN = "a node this reader may not read";

/** With no reader, only what anyone the host lets in may read. */
export const sightOf = (model: Pick<Model, "kinds">, own: World["own"], reader: Reader | null): Sight => {
  const rules = (id: string) => model.kinds.get(parseNodeId(id)?.kind as KindId)?.visibility ?? null;
  /** For each `granted` audience, the nodes a live grant to this reader covers. */
  const covered = new Map<Audience, ReadonlySet<unknown>>();
  const covers = (who: Extract<Audience, { who: "granted" }>, actor: string): ReadonlySet<unknown> => {
    const have = covered.get(who) ?? new Set([...own].flatMap(([by, grant]) => {
      if (parseNodeId(by)?.kind !== who.by) return [];
      const stage = model.kinds.get(who.by)?.stageOf(grant.s);
      return (stage === "open" || stage === "done") && valuesAt(grant.data, who.to).includes(actor) ? valuesAt(grant.data, who.over) : [];
    }));
    covered.set(who, have);
    return have;
  };
  const readable = new Set<string>();
  const node = (id: string, proposed?: unknown): boolean => {
    if (own.has(id as NodeId)) return readable.has(id);
    const rule = rules(id);
    return rule === null || allows(rule.node, id, proposed);
  };
  const allows = (who: Audience, id: string, data: unknown): boolean => {
    switch (who.who) {
      case "anyone": return true;
      case "person": return reader?.as === "act";
      case "role": return reader?.roles?.includes(who.role) ?? false;
      case "party": return reader !== null && valuesAt(data, who.field).includes(reader.actor);
      // A field that names no node leaves nobody who could read it.
      case "readers": return who.of.every((path) => { const of = valuesAt(data, path); return of.length > 0 && of.every((x) => typeof x === "string" && node(x)); });
      case "granted": return reader !== null && covers(who, reader.actor).has(id);
      case "any": return who.of.some((one) => allows(one, id, data));
    }
  };
  // One node's readers may be another's, so what is readable grows until nothing is added. Nodes that name only each
  // other are never added, and nobody reads them.
  for (let left = [...own], before = -1; before !== left.length;) {
    before = left.length;
    left = left.filter(([id, { data }]) => { const rule = rules(id), sees = rule === null || allows(rule.node, id, data); if (sees) readable.add(id); return !sees; });
  }
  const field = (id: string, name: string, data: unknown): boolean => { const who = rules(id)?.fields?.[name]; return who === undefined || allows(who, id, data); };
  /** Whether a cause's subject is a node they may not read, alone or after the word of the edge that brought it. */
  const names = (about: string): boolean => [...about.matchAll(/:/g)].some(({ index }) => { const id = about.slice(index + 1); return own.has(id as NodeId) && !node(id); });
  return {
    node,
    whole: (id, proposed) => node(id, proposed) && Object.keys(rules(id)?.fields ?? {}).every((name) => field(id, name, own.get(id as NodeId)?.data ?? proposed)),
    history: (id) => { const rule = rules(id); return node(id) && (rule === null || allows(rule.history, id, own.get(id as NodeId)?.data)); },
    data: (id, data) => (node(id) ? Object.fromEntries(Object.entries((data ?? {}) as object).filter(([name]) => field(id, name, own.get(id as NodeId)?.data))) : {}),
    causes: (causes) => {
      const seen = new Map<string, Cause>();
      for (const c of causes) {
        const about = names(`:${c.about}`) ? HIDDEN : c.about, key = causeKey(c.kind, about), same = seen.get(key);
        // Two hidden nodes that bring one harm read as one, so nobody counts them.
        seen.set(key, { key, kind: c.kind, about, weight: same ? heavier(same.weight, c.weight) : c.weight, roots: [...new Set([...same?.roots ?? [], ...c.roots.filter((r) => node(r))])] });
      }
      return [...seen.values()];
    },
  };
};

/** What both let a reader see: a model as it stood is read by whoever might read it then and may read it now. */
export const sightOfBoth = (then: Sight, now: Sight): Sight => ({
  node: (id, proposed) => then.node(id, proposed) && now.node(id, proposed),
  whole: (id, proposed) => then.whole(id, proposed) && now.whole(id, proposed),
  history: (id) => then.history(id) && now.history(id),
  data: (id, data) => now.data(id, then.data(id, data)),
  causes: (causes) => now.causes(then.causes(causes)),
});

/**
 * What each node would say after each event of an envelope, so its audience and the person it is about can be asked
 * before it is in. The guards are the door's to ask: here every one holds. An event its kind cannot read says nothing.
 */
export const wouldSayAfterEach = (model: Pick<Model, "kinds">, world: Pick<World, "own" | "at">, e: Envelope, changes: readonly (Change | null)[]): readonly ReadonlyMap<string, unknown>[] => {
  const states = new Map<string, NodeState<string, unknown>>();
  return e.events.map(({ node, event }, i) => {
    const kind = model.kinds.get(parseNodeId(node)?.kind as KindId), from = states.get(node) ?? world.own.get(node as NodeId) ?? kind?.initial, payload = payloadOf(kind, event, changes[i]);
    if (kind && from && changes[i] && kind.unread(event, payload) === null) states.set(node, kind.stepRaw(from, event, payload, { node: node as NodeId, actor: actorOf(e), at: world.at, admitted: true, override: null, guards: () => true, party: () => true, depends: () => [] }).to);
    return new Map([...states].map(([id, state]) => [id, state.data]));
  });
};
/** What each node would say once the whole envelope is in. */
export const wouldSay = (...of: Parameters<typeof wouldSayAfterEach>): ReadonlyMap<string, unknown> => wouldSayAfterEach(...of).at(-1) ?? new Map();
