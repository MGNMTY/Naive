// What the door says of one envelope against one world. Pure: no clock, no store, no key. The events are judged in
// order, each against the world the one before left, and the line is all or nothing.

import { isDeepStrictEqual } from "node:util";
import { mayFire, parseNodeId, type FieldPath, type KindId, type NodeId, type StepCtx } from "../machine/machine.ts";
import type { Change } from "../reads/index.ts";
import { RELATION, type RelationData } from "../graph/relation.ts";
import { actorOf, contentOnly, ERASES_OTHERS, ERASURE, payloadOf, valuesAt, worldFrom, type Model, type World } from "../reads/index.ts";
import type { Envelope, MovedEvent, Outcome } from "../ports/timeline.ts";
import { changeOf } from "./content-change.ts";
import type { Registry } from "../registry/kind-registry.ts";
import { fieldsOf } from "./field-rules.ts";
import { readsAsAnother, sameProblem, type FromLines } from "./same-rules.ts";

export interface Refusal { readonly rule: string; readonly why: string; readonly node: string | null }
export type Verdict =
  | { readonly _tag: "Line"; readonly outcome: Extract<Outcome, { _tag: "moved" | "held" }> }
  | { readonly _tag: "Refuse"; readonly refusal: Refusal };

/** A kind that names a product no kind and no word of this model comes from. */
const off = (model: Model, kind: string): string | null => {
  const at = kind.indexOf(":"), product = kind.slice(0, at + 1);
  return at < 0 || [...model.kinds.keys(), ...model.vocabulary.words.map((w) => w.word)].some((x) => x.startsWith(product)) ? null : kind.slice(0, at);
};

const names = (data: unknown, path: FieldPath, actor: string): boolean => valuesAt(data, path).includes(actor);

/**
 * The field that names who keeps a node, when this actor is not among them. A node nobody started has no keeper yet, so
 * its first event is asked by its own spec and an edge onto it is nobody's to assert.
 */
const keptFrom = (model: Model, world: World, node: NodeId, actor: string): FieldPath | null => {
  const field = model.kinds.get(parseNodeId(node)?.kind as KindId)?.keepers ?? null;
  return field === null || names(world.own.get(node)?.data, field, actor) ? null : field;
};
/** The node an event of a relation puts an edge on, or takes one off. */
const relatedTo = (event: string, node: NodeId, world: World): NodeId | null =>
  parseNodeId(node)?.kind === RELATION && event !== "propose" ? (world.own.get(node)?.data as RelationData | undefined)?.related?.dependent ?? null : null;
/** The node a draft's own proposal names, when the draft also asserts it. */
const proposedOn = (e: Envelope["events"][number], change: Change | null | undefined): NodeId | null => {
  const on = e.kind === RELATION && e.event === "propose" ? change?.set["dependent"] : null;
  return typeof on === "string" ? on as NodeId : null;
};

/**
 * The first of a draft's moves that is not this person's to answer: it belongs to a party they are not, or changes what
 * a node they do not keep says or depends on. It is no more theirs to decline, or to close with an accept that is
 * refused, than it is theirs to make.
 */
export const notTheirs = (drafted: Envelope, changes: readonly (Change | null)[], by: Envelope, world: World, model: Model): Refusal | null => {
  const actor = actorOf(by);
  const waits = (node: string, on: string, field: FieldPath): Refusal => ({ rule: "authority", why: `the draft waits for whoever ${on} names at ${field}, and ${actor.id} is not`, node });
  for (const [i, e] of drafted.events.entries()) {
    const node = e.node as NodeId, kind = model.kinds.get(e.kind as KindId), spec = kind?.table.events.find((x) => x.kind === e.event), data = world.own.get(node)?.data;
    const related = proposedOn(e, changes[i]) ?? relatedTo(e.event, node, world), kept = related === null ? null : keptFrom(model, world, related, actor.id);
    if (kept !== null) return waits(node, related!, kept);
    // A node the draft itself would start names nobody yet.
    if (!kind || data === undefined) continue;
    if (spec?.by.who === "party" && !mayFire(spec.by, { actor, party: (field) => names(data, field, actor.id) })) return waits(node, node, spec.by.field);
    const mine = keptFrom(model, world, node, actor.id);
    if (mine !== null && (spec === undefined || changesOf(changes[i], spec.sets).length > 0)) return waits(node, node, mine);
  }
  return null;
};

/** The fields a write changes that its event does not say it sets, which is content. */
const changesOf = (change: Change | null | undefined, sets: readonly string[] = []): readonly string[] =>
  change ? [...Object.keys(change.set), ...change.removed].filter((f) => !sets.includes(f)) : [];

export const judge = (envelope: Envelope, changes: readonly (Change | null)[], start: World, model: Model & Pick<Registry, "holds">, from?: FromLines): Verdict => {
  const actor = actorOf(envelope), did: MovedEvent[] = [];
  let world = start, held = false;
  for (const [i, e] of envelope.events.entries()) {
    const refuse = (rule: string, why: string): Verdict => ({ _tag: "Refuse", refusal: { rule, why, node: e.node } });
    const parsed = parseNodeId(e.node), kind = parsed ? model.kinds.get(parsed.kind) : undefined;
    const product = kind ? null : off(model, e.kind);
    if (product !== null) return refuse("extension-off", `${product} is off in this model, so ${e.node} does not move`);
    if (!parsed || !kind || parsed.kind !== e.kind) return refuse("unknown-kind", `${e.node} is not a ${e.kind} this model knows`);
    const initial = kind.initial, spec = kind.table.events.find((x) => x.kind === e.event);
    if (!initial) return refuse("no-event", `a ${e.kind} is worked out from its edges and takes no event`);
    if (spec && (spec.class === "timer" || spec.class === "reaction")) return refuse("authority", `${e.event} is raised by replay, never sent`);
    if (envelope.entryclass === "observation" && spec?.class === "act") return refuse("authority", `an observation reports what happened, and ${e.event} is a decision`);

    // No kept decision undoes an erasure, so nobody asks for another's but whom the product lets.
    if (e.kind === ERASURE && actor.kind === "person" && parsed.key !== actor.id && !model.holds(ERASES_OTHERS, actor, (of) => world.nodes(of) ?? [])) return refuse("authority", `only ${parsed.key}, or a person let to erase others, erases what is said of ${parsed.key}`);
    const node = e.node as NodeId, state = world.own.get(node) ?? initial, change = changes[i], another = readsAsAnother(node, world);
    if (another !== null) return refuse("guard", another);
    // A move hands its kind only the fields it set, so a field it took away would be gone from the content and not from the state.
    if (spec && change && change.removed.length > 0) return refuse("no-event", `${e.event} takes no field away: that is a change of its own, amend or revise, beside it in the envelope`);
    // Asked of the state before the write, also when the write moves it, so no move carries a change past an approval.
    const writes = change && (Object.keys(change.set).length > 0 || change.removed.length > 0) ? change : null, active = state.cfg?.active ?? [state.s];
    // What an event says it sets is part of the move, and no other event writes it. All else a write says is content.
    const sets = spec?.sets ?? [], keys = writes ? [...Object.keys(writes.set), ...writes.removed] : [];
    const owners = (f: string): readonly string[] => (sets.includes(f) ? [] : kind.table.events.filter((x) => x.sets?.includes(f)).map((x) => x.kind));
    const taken = keys.find((f) => owners(f).length > 0 && !isDeepStrictEqual(writes?.set[f], (state.data as Record<string, unknown> | null)?.[f]));
    if (taken !== undefined) return refuse("frozen", `${e.node}: only ${owners(taken).join(" or ")} writes ${taken}`);
    const said = changesOf(writes, sets).length > 0 && envelope.entryclass !== "observation" ? changeOf(kind.table, initial.s, active, actor) : null;
    if (said?.then === "refuse") return refuse(said.rule, said.rule === "frozen"
      ? `what a ${state.s} ${e.kind} says was agreed by those it names, so only an event of its own changes it` : `a ${state.s} ${e.kind} is over, so what it says stands`);
    const related = relatedTo(e.event, node, world), about = related ?? (said && world.own.has(node) ? node : null);
    const kept = about === null || envelope.entryclass === "observation" ? null : keptFrom(model, world, about, actor.id);
    if (kept !== null && envelope.entryclass === "act") return refuse("authority", `only whoever ${about} names at ${kept} changes what it ${related === null ? "says" : "depends on"}, and ${actor.id} is not`);
    // A system's report is held to them too: it may say what it saw, and not change what nobody or only a person changes.
    const fields = writes ? fieldsOf(active.flatMap((s) => kind.fields[s] ?? []), state.data, writes, actor) : null;
    if (fields?.then === "refuse") return refuse(fields.rule, `${e.node}: ${fields.why}`);
    if (contentOnly(kind, e.event)) {
      if (!said) return refuse("no-event", `${e.event} changes nothing`);
      if (said.event !== e.event) return refuse("no-row", `a ${state.s} ${e.kind} has no ${e.event}: it takes ${said.event}`);
    }
    const payload = payloadOf(kind, e.event, change), unread = kind.unread(e.event, payload);
    if (unread !== null) return refuse("no-event", `${e.node} cannot read this ${e.event}: ${unread}`);
    const apart = state.s === "absent" ? null : sameProblem(e, payload, envelope, world, start, model, actor, (of, by) => keptFrom(model, world, of, by.id) === null, from);
    if (apart !== null && envelope.entryclass === "act") return refuse(apart.rule, apart.why);
    const named = envelope.entryclass === "act" ? e.override : null;
    const ctx: StepCtx = {
      node, actor, at: world.at, admitted: false, override: named?.reason ?? null, passes: named ? [named.guard] : [],
      party: (field) => names(state.data, field, actor.id), depends: (edge) => world.depends(node, edge), nodes: world.nodes,
    };
    /** A rule's sentence with its `{names}` filled: the node's own key, what this write sets, then what the node says. */
    const told = (why: string): string => why.replace(/\{(\w+)\}/g, (token, name: string) => {
      const value = name === "id" ? parsed.part ?? parsed.key : change?.set[name] ?? (state.data as Record<string, unknown> | null)?.[name];
      return typeof value === "string" ? value : token;
    });
    const asked = kind.stepRaw(state, e.event, payload, ctx);
    // A person may have given this class of decision away before. It covers the move and never the content: `said` and `fields` still hold it.
    const right = asked.held && envelope.entryclass === "draft" && spec?.right !== undefined && model.holds(spec.right, actor, (of) => world.nodes(of) ?? []) ? spec.right : undefined;
    const out = right === undefined ? asked : kind.stepRaw(state, e.event, payload, { ...ctx, admitted: true });
    if (out.refused) return refuse(out.refused.refuse_rule ?? out.refused.rule, told(out.refused.why));
    // Only an agent drafts. A person who may not make a move is told so, and asks nobody to sign it for them.
    if (out.held && envelope.entryclass !== "draft") return refuse("authority", told(spec?.why ?? ""));
    // The events after a held one are judged as if a person had said yes to it. One that breaks a rule for everyone is
    // refused here, because nobody could accept the draft, and some could not even be shown to anyone.
    held ||= out.held || kept !== null || said?.then === "hold" || fields?.then === "hold";
    const { to } = out.held ? kind.stepRaw(state, e.event, payload, { ...ctx, admitted: true }) : out;
    const before = state.waiting ?? [];
    const starts: Record<string, string[]> = {};
    for (const x of kind.effects) if (x.on === e.event || kind.table.events.some((t) => t.class === "timer" && t.kind === x.on)) (starts[x.on] ??= []).push(x.program._tag);
    did.push({
      guardsHeld: out.guards.held, overridden: named && out.guards.failed.includes(named.guard) ? [named] : [],
      timers: (to.waiting ?? []).filter((w) => !before.includes(w)).map((w) => ({ timer: w.timer, due: Date.parse(w.due) })),
      ...(Object.keys(starts).length ? { starts } : {}), ...(right === undefined ? {} : { right }),
    });
    world = worldFrom(new Map(world.own).set(node, to), model, world.at);
  }
  return { _tag: "Line", outcome: held ? { _tag: "held" } : { _tag: "moved", events: did } };
};
