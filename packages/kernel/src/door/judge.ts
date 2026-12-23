// What the door says of one envelope against one world. Pure: no clock, no store, no key. The events are judged in
// order, each against the world the one before left, and the line is all or nothing.

import { isDeepStrictEqual } from "node:util";
import { parseNodeId, type FieldPath, type NodeId, type StepCtx } from "../machine/machine.ts";
import type { Change } from "../reads/index.ts";
import { actorOf, contentOnly, payloadOf, worldFrom, type Model, type World } from "../reads/index.ts";
import type { Envelope, MovedEvent, Outcome } from "../ports/timeline.ts";
import { changeOf } from "./content-change.ts";
import type { Registry } from "../registry/kind-registry.ts";
import { fieldsOf } from "./field-rules.ts";

export interface Refusal { readonly rule: string; readonly why: string; readonly node: string | null }
export type Verdict =
  | { readonly _tag: "Line"; readonly outcome: Extract<Outcome, { _tag: "moved" | "held" }> }
  | { readonly _tag: "Refuse"; readonly refusal: Refusal };

/** A kind that names a product no kind and no word of this model comes from. */
const off = (model: Model, kind: string): string | null => {
  const at = kind.indexOf(":"), product = kind.slice(0, at + 1);
  return at < 0 || [...model.kinds.keys(), ...model.vocabulary.words.map((w) => w.word)].some((x) => x.startsWith(product)) ? null : kind.slice(0, at);
};

/** Whether the value at a path is this actor: `owner`, `claim.by`, or `approvers[]` for any item. */
const names = (data: unknown, path: FieldPath, actor: string): boolean => {
  let at: readonly unknown[] = [data];
  for (const step of path.split(".")) {
    const list = step.endsWith("[]"), key = list ? step.slice(0, -2) : step;
    at = at.flatMap((x) => { const v = x !== null && typeof x === "object" ? (x as Record<string, unknown>)[key] : undefined; return list ? (Array.isArray(v) ? v : []) : [v]; });
  }
  return at.includes(actor);
};

/** The fields a write changes that its event does not say it sets, which is content. */
const changesOf = (change: Change | null | undefined, sets: readonly string[] = []): readonly string[] =>
  change ? [...Object.keys(change.set), ...change.removed].filter((f) => !sets.includes(f)) : [];

export const judge = (envelope: Envelope, changes: readonly (Change | null)[], start: World, model: Model & Pick<Registry, "holds">): Verdict => {
  const actor = actorOf(envelope), did: MovedEvent[] = [];
  let world = start;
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

    const node = e.node as NodeId, state = world.own.get(node) ?? initial, change = changes[i];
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
    if (said?.then === "refuse") return refuse(said.rule, `a ${state.s} ${e.kind} is over, so what it says stands`);
    // A system's report is held to them too: it may say what it saw, and not change what nobody or only a person changes.
    const fields = writes ? fieldsOf(active.flatMap((s) => kind.fields[s] ?? []), state.data, writes, actor) : null;
    if (fields?.then === "refuse") return refuse(fields.rule, `${e.node}: ${fields.why}`);
    if (contentOnly(kind, e.event)) {
      if (!said) return refuse("no-event", `${e.event} changes nothing`);
      if (said.event !== e.event) return refuse("no-row", `a ${state.s} ${e.kind} has no ${e.event}: it takes ${said.event}`);
    }
    const payload = payloadOf(kind, e.event, change), unread = kind.unread(e.event, payload);
    if (unread !== null) return refuse("no-event", `${e.node} cannot read this ${e.event}: ${unread}`);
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
    if (out.held && envelope.entryclass === "observation") return refuse("authority", told(spec?.why ?? ""));
    if (out.held || said?.then === "hold" || fields?.then === "hold") return { _tag: "Line", outcome: { _tag: "held" } };
    const before = state.waiting ?? [];
    const starts: Record<string, string[]> = {};
    for (const x of kind.effects) if (x.on === e.event || kind.table.events.some((t) => t.class === "timer" && t.kind === x.on)) (starts[x.on] ??= []).push(x.program._tag);
    did.push({
      guardsHeld: out.guards.held, overridden: named && out.guards.failed.includes(named.guard) ? [named] : [],
      timers: (out.to.waiting ?? []).filter((w) => !before.includes(w)).map((w) => ({ timer: w.timer, due: Date.parse(w.due) })),
      ...(Object.keys(starts).length ? { starts } : {}), ...(right === undefined ? {} : { right }),
    });
    world = worldFrom(new Map(world.own).set(node, out.to), model, world.at);
  }
  return { _tag: "Line", outcome: { _tag: "moved", events: did } };
};
