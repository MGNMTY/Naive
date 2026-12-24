// A part of a target architecture as a node kind (EE-266, EE-300). It is the second kind on the one machine,
// and the first one the door admits besides the worker. The rules are the ones targetWriteRefusal shipped,
// unchanged: a person may write a part, and an agent may add or reword a part nobody has accepted, but may not
// set, change or remove an acceptance, and may not change or remove a part a person accepted.
//
// A part is absent when it is new, proposed when it is there and unaccepted, and accepted when a person accepted it.
// Judging each intent of a folder's write against the state its record claims, rather than against the state the
// previous intent of the same write reached, is enough for these rows, because an agent's first refusal is the one
// the old rule returned.
//
// Accepting is door-elsewhere: the decision's merge, and `naive target accept`, are the doors that accept a
// part. The sentences are the ones the router already returned, with who accepted it filled from the payload.
//
// At the kernel's door (`targetPartOver`) a part is the node `target-part/<target>#<part>`, and its target's record
// becomes its events (record-events.ts). What a folder's commands check in the files, the guards read off the graph: a
// target lists the part and has its slot, what it links is written, and whoever accepts it is who it says accepted it.
// A change to an accepted part is the kernel's own `revise`, a person's alone, and an agent's waits as a draft.

import { guard, none, type Guard } from "../../../../kernel/src/machine/kind-aspects.ts";
import type { Actor, FieldPath, GuardCtx, Instant, KindId, NodeId, NodeKind, Parsed, Produced, RegisteredKind } from "../../../../kernel/src/machine/machine.ts";
import { describe, nodeId, parseNodeId, producer } from "../../../../kernel/src/machine/machine.ts";
import { changeOf } from "../../../../kernel/src/door/content-change.ts";
import type { Admission, Intent } from "../../platform/graph/admit.ts";
import { actorOf, admit } from "../../platform/graph/admit.ts";
import type { TargetArchitecture } from "../../records/types/records.d.ts";
import { CONOPS_FIELD, isAccepted, partsById, samePart, TELOS_ROUTE, type Part } from "../target-parts.ts";

const id = (s: string): KindId => s as KindId;
const f = (s: string): FieldPath => s as FieldPath;
const KIND = id("target-part");
const NO_CLOCK = "" as Instant;

/** The three states a part is in. Proposed is unaccepted. Accepted names who accepted it, or when. */
export const STATUSES = ["absent", "proposed", "accepted"] as const;
export type PartStatus = typeof STATUSES[number];

/** What a part's own events leave behind: what its record says of it. */
export type PartData = Partial<Part>;
type PartEvents = Record<"add" | "accept" | "withdraw" | "remove", PartData>;
type Ctx = GuardCtx<PartStatus, PartData>;
/** What is wrong with a part on a target of one level, from the slots and blocks Naive ships. */
export type Slots = (part: Part, level: "business" | "product") => readonly string[];

const asIs = <P,>(): (value: unknown) => Parsed<P> => (value): Parsed<P> => ({ ok: true, value: value as P });
const PROPOSE = "naive target propose --part <file.json>";
const acceptWhy = "only a person accepts a part of the target: an agent may not set or change accepted_by or accepted_at (part {id}). Propose it with " + PROPOSE + ", and a person accepts it with naive target accept {id} --by <person>";
const amendWhy = "part {id} was accepted by {by}, so an agent may not change it: propose the change as a new part with " + PROPOSE + ", and a person accepts it";
const removeWhy = "part {id} was accepted by {accepted_by}, so an agent may not remove it: a person removes it";

/** The node a linked part rests on: the goal, requirement or bet its route names. The telos is a goal its route does not name. */
export const linked = ({ slot }: PartData): NodeId | null => {
  const at = slot && "record" in slot ? /^strategy\/(goal|requirement|bet)s\/(.+)$/.exec(slot.record) : null;
  return at ? nodeId(id(at[1]!), at[2]!) : null;
};
const onGraph = (slots: Slots): Readonly<Record<"fits" | "linked" | "names-who", Guard<PartStatus, PartData>>> => ({
  fits: guard({ kinds: ["target-architecture"] }, ({ state, payload, nodes }) => {
    const part = { ...state.data, ...(payload as PartData | null) } as Part;
    const lists = nodes("target-architecture").flatMap(({ stage, own }) => {
      const t = own.data as { readonly level?: "business" | "product"; readonly parts?: readonly unknown[]; readonly [CONOPS_FIELD]?: unknown };
      return stage !== "gone" && t.level && (t.parts?.includes(part.id) || t[CONOPS_FIELD] === part.id) ? [t.level] : [];
    });
    if (!part.slot || !part.origin) return "a part says the slot it fills and where it came from";
    if (!lists.length) return `no target lists the part ${part.id}`;
    const wrong = lists.map((level) => slots(part, level));
    return wrong.some((w) => !w.length) ? null : wrong[0]!.join("; ");
  }),
  linked: guard({ kinds: ["goal", "requirement", "bet", "telos"] }, ({ state, payload, nodes }) => {
    const part = { ...state.data, ...(payload as PartData | null) }, to = linked(part), on = to && { id: to, kind: parseNodeId(to)!.kind as "goal" | "requirement" | "bet" }, telos = part.slot && "record" in part.slot && part.slot.record === TELOS_ROUTE;
    const there = on ? nodes(on.kind).some((n) => n.id === on.id && n.stage !== "absent")
      : !telos || nodes("telos").some((n) => n.stage === "open" || n.stage === "done") || nodes("goal").some((n) => n.stage !== "absent" && (n.own.data as { readonly kind?: string }).kind === "venture");
    return there ? null : `${part.id} links ${to ?? "the telos"}, which the business does not hold: write it first, since a target links a record and never copies it`;
  }),
  "names-who": guard({}, ({ payload, actor }) => {
    const { accepted_by: who, accepted_at: when } = (payload as PartData | null) ?? {};
    return who === actor.id && when ? null : `whoever accepts a part is who it says accepted it, and when: it says ${who ?? "nobody"}, and ${actor.id} accepts it`;
  }),
});
/** A registry nobody handed the slots: no part of a target goes anywhere. */
const UNREAD: Slots = () => ["the slots a target has could not be read"];

/** The kind. `add` is anyone's. The three that touch an acceptance, or take a part away, are a person's. */
export const targetPartOver = (slots: Slots): NodeKind<PartStatus, PartData, PartEvents> => ({
  id: KIND,
  source: "events",
  effects: none("no-outside-world"), visibility: none("undecided"),
  states: {
    absent: { stage: "absent" },
    proposed: { stage: "proposed" },
    accepted: { stage: "done" },
  },
  initial: { s: "absent", data: { id: "" } },
  events: {
    add: { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone may add a part nobody has accepted", parse: asIs() },
    accept: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "door-elsewhere", why: acceptWhy, parse: asIs() },
    withdraw: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person takes a proposed part off the target", parse: asIs() },
    remove: { class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "door-elsewhere", why: removeWhy, parse: asIs() },
  },
  moves: [
    { from: "absent", on: "add", to: "proposed", when: ["fits", "linked"] },
    { from: ["absent", "proposed", "accepted"], on: "accept", to: "accepted", when: ["fits", "linked", "names-who"] },
    { from: "proposed", on: "withdraw", to: "absent" },
    { from: "accepted", on: "remove", to: "absent" },
  ],
  guards: onGraph(slots),
  // A part that is gone says nothing, so one added again later starts from its own words.
  reduce: (data, { kind, payload }, to): PartData => (to === "absent" || kind === "remove" ? { id: data.id ?? "" } : { ...data, ...payload }),
  // An accepted part keeps its slot: a part of another slot is another part.
  fields: { accepted: { frozen: [f("slot")] } },
  produces: producer(["contains", "on"], ({ id: own, s, data }): readonly Produced<"contains" | "on">[] => {
    const target = parseNodeId(own), on = linked(data);
    return s === "absent" ? [] : [
      ...(target?.part ? [{ kind: "contains", dependent: nodeId(id("target-architecture"), target.key), at: f("id") } as const] : []),
      ...(on ? [{ kind: "on", on, at: f("slot.record") } as const] : []),
    ];
  }),
  // A gap is read against what the part says, and not against who accepted it or why.
  says: ({ data: { slot, value } }) => ({ slot, value }),
  stored: {
    record: "target-architecture",
    parts: f("parts"),
    /** One part of the record: the state it claims is whether it names who accepted it. */
    read: (part: unknown) => (part !== null && typeof part === "object" ? { s: isAccepted(part as PartData) ? "accepted" : "proposed", data: part as PartData } : null),
    write: () => ({}),
  },
});
export const targetPart = targetPartOver(UNREAD);
/** The same rows where the commands have read the files: `naive target propose` and `accept` check the slot, the link and the name. */
const IN_FOLDER: typeof targetPart = { ...targetPart, guards: { fits: guard({}, () => null), linked: guard({}, () => null), "names-who": guard({}, () => null) } };

/** The kind described, for the Lean generator and the door. */
export const REGISTERED: readonly RegisteredKind[] = [describe(IN_FOLDER)];
const KINDS = new Map(REGISTERED.map((k) => [k.id, k]));

const partNode = (part: string): NodeId => nodeId(KIND, part);
const stateOf = (was: boolean, accepted: boolean): PartStatus => (was ? (accepted ? "accepted" : "proposed") : "absent");

/**
 * The events one write of a target is, in the order the old rule checked them: a new part, then an acceptance
 * change, then a change to a part a person accepted, and then a removal of one. The first refusal is the one
 * that rule returned.
 */
function intentsOf(stored: Partial<TargetArchitecture> | null, input: Partial<TargetArchitecture> | null): { intent: Intent; s: PartStatus; refuse?: string }[] {
  const before = partsById(stored);
  const after = partsById(input);
  const out: { intent: Intent; s: PartStatus; refuse?: string }[] = [];
  for (const [part, p] of after) {
    const was = before.get(part);
    const s = stateOf(!!was, isAccepted(was));
    if (!was) out.push({ s: "absent", intent: { node: partNode(part), kind: "add", payload: { id: part } } });
    if ((p.accepted_by ?? null) !== (was?.accepted_by ?? null) || (p.accepted_at ?? null) !== (was?.accepted_at ?? null))
      out.push({ s, intent: { node: partNode(part), kind: "accept", payload: { id: part } } });
    if (was && isAccepted(was) && !samePart(p, was))
      out.push({ s: "accepted", intent: { node: partNode(part), kind: "revise", payload: {} }, refuse: amendWhy.replace("{id}", part).replace("{by}", was.accepted_by ?? "a person") });
  }
  for (const [part, was] of before) if (isAccepted(was) && !after.has(part))
    out.push({ s: "accepted", intent: { node: partNode(part), kind: "remove", payload: { id: part, accepted_by: was.accepted_by ?? "a person" } } });
  return out;
}

/**
 * Why a write of a target is refused, or null. The same shape the tests called before the door: a person may write
 * acceptance, and an agent hears the sentence `targetAdmission` returns. The decision is `admit`'s.
 */
export function targetWriteRefusal({ stored, input, person }: { stored: Partial<TargetArchitecture> | null; input: Partial<TargetArchitecture>; person: boolean }): string | null {
  const admitted = targetAdmission(stored, input, actorOf(person ? "person" : "agent", null));
  return admitted.then === "pass" ? null : admitted.why;
}

/** Admits a write of a target. A pass changes nothing about who may accept a part. */
export function targetAdmission(stored: unknown, input: unknown, actor: Actor): Admission {
  const before = stored && typeof stored === "object" ? stored as Partial<TargetArchitecture> : null;
  const after = input && typeof input === "object" ? input as Partial<TargetArchitecture> : null;
  // A change to an accepted part is no row of the table: the kernel gives every kind `revise`, which is a person's.
  const results = intentsOf(before, after).map(({ intent, s, refuse }): Admission => (refuse !== undefined
    ? changeOf(REGISTERED[0]!.table, "absent", [s], actor).then === "pass" ? { then: "pass", events: [intent] } : { then: "refuse", rule: "door-elsewhere", why: refuse, run: null }
    : admit({ intents: [intent], states: new Map([[intent.node, { s, data: {}, causes: [] }]]), actor, at: NO_CLOCK, override: null, unverified_counts: true }, KINDS)));
  return results.find((r) => r.then !== "pass") ?? { then: "pass", events: results.flatMap((r) => (r.then === "pass" ? r.events : [])) };
}
