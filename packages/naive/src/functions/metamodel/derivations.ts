// The rules that work out the slots nobody writes (EE-483). A slot whose value follows from other slots names its rule here
// and holds no value: a process group's contract is computed from its processes (the levels view), an activity is held to
// what holds its process, and its purpose is the parent output it serves (the element contract view). A copy of any of
// these would be one fact stored twice.
//
// Each rule is pure over the tree of elements. It gives a value, or a hole that says exactly what it lacks. `resolved`
// returns the same element with every rule worked out, for the page that shows it and for the definition code prints.
import { hole, isDerived, isHole, isProposed, isVerified, proposed, valueOf, type Arrow as ArrowSchema, type Control as ControlSchema, type Derivation, type ComputationRef, type Element, type ElementObject, type Filled, type Hole, type Input, type Mechanism, type Output, type PartRef, type PartSlot, type RecordRef, type Trigger as TriggerSchema } from "./element.ts";
import type { ElementId } from "../../core/element-id.ts";
import { isOwed } from "../../records/record-type.ts";

type Arrow = typeof ArrowSchema.Type;
type Control = typeof ControlSchema.Type;
type Trigger = typeof TriggerSchema.Type;

/** The slots a rule may work out. */
export const RULED = ["outputs", "inputs", "controls", "mechanism", "trigger", "conditions", "purpose", "arrows"] as const;
export type Ruled = (typeof RULED)[number];
type ValueOf<K extends Ruled> = Filled<Element[K]>;

/** The elements a rule reads, by id and by parent, with each slot's value worked out once. */
export interface Tree {
  readonly byId: ReadonlyMap<string, Element>;
  readonly children: (id: string) => readonly Element[];
  /** The element that computes a value: the one activity of the one process that lists it, else that process. None when no process or more than one does. */
  readonly computedBy: (c: ComputationRef) => ElementId | undefined;
  readonly read: <K extends Ruled>(e: Element, slot: K) => ValueOf<K> | Hole;
}
/** One rule for one slot: what it does in words, and the function that does it. */
export interface Rule<K extends Ruled = Ruled> extends Derivation { readonly slot: K; readonly of: (e: Element, tree: Tree) => ValueOf<K> | Hole }
const rule = <K extends Ruled>(r: Rule<K>): Rule<K> => r;

/** A name's key: an owed name and a module of one id but two kinds are two things. */
const key = (r: RecordRef): string => isOwed(r) ? `${r.owed}:${r.id}` : `record-type:${r.id}`;
const distinct = <T,>(xs: readonly T[], by: (x: T) => string): T[] => [...new Map(xs.map((x) => [by(x), x] as const).reverse()).values()].reverse();
/** Every value of one slot over many elements, a hole adding nothing. */
const all = <T,>(xs: readonly (readonly T[] | Hole)[]): T[] => xs.flatMap((x) => isHole(x) ? [] : [...(x as readonly T[])]);
const parentOf = (e: Element, tree: Tree): Element | undefined => e.parent === null ? undefined : tree.byId.get(e.parent);
/** The processes under an element, itself when it is one. */
const processes = (e: Element, tree: Tree): readonly Element[] => e.level >= 3 ? [e] : tree.children(e.id).flatMap((c) => processes(c, tree));
const writes = (e: Element, tree: Tree): Output[] => distinct(all(processes(e, tree).map((p) => tree.read(p, "outputs"))), (o) => `${key(o.record)}/${o.type}`);
const reads = (e: Element, tree: Tree): Input[] => distinct(all(processes(e, tree).map((p) => tree.read(p, "inputs"))), (i) => key(i.record));
const NO_PROCESS = "it has no process to compute this from";

export const outputsOfItsProcesses = rule({
  id: "outputs-of-its-processes", slot: "outputs", states: "everything its processes write",
  of: (e, tree) => { const xs = writes(e, tree); return xs.length === 0 ? hole(NO_PROCESS) : xs; },
});
export const inputsFromOutside = rule({
  id: "inputs-from-outside", slot: "inputs", states: "everything its processes read that none of them writes",
  of: (e, tree) => { const own = new Set(writes(e, tree).map((o) => key(o.record))); return reads(e, tree).filter((i) => !own.has(key(i.record))); },
});
export const controlsOfItsProcesses = rule({
  id: "controls-of-its-processes", slot: "controls", states: "every control that holds one of its processes",
  of: (e, tree) => distinct(all<Control>(processes(e, tree).map((p) => tree.read(p, "controls"))), (c) => `${key(c.ref)}<${c.source}`),
});
export const roleOfItsProcesses = rule({
  id: "role-of-its-processes", slot: "mechanism", states: "the role that performs most of its processes",
  of: (e, tree) => {
    const count = new Map<string, { m: Mechanism, n: number }>();
    for (const p of processes(e, tree)) {
      const m = tree.read(p, "mechanism");
      if (!isHole(m)) count.set(key(m.role), { m, n: (count.get(key(m.role))?.n ?? 0) + 1 });
    }
    const most = [...count.values()].sort((a, b) => b.n - a.n)[0];
    return most === undefined ? hole(NO_PROCESS) : most.m;
  },
});
export const startsOfItsProcesses = rule({
  id: "starts-of-its-processes", slot: "trigger", states: "everything that starts one of its processes",
  of: (e, tree) => { const xs = distinct(all<Trigger>(processes(e, tree).map((p) => tree.read(p, "trigger"))), (t) => `${t.kind}/${key(t.ref)}`); return xs.length === 0 ? hole(NO_PROCESS) : xs; },
});

/** Controls only tighten going down (the element contract view), so what holds the parent holds its children. */
export const heldLikeItsParent = rule({
  id: "held-like-its-parent", slot: "controls", states: "the controls of its parent",
  of: (e, tree) => {
    const p = parentOf(e, tree);
    if (p === undefined) return hole("it has no parent");
    const c = tree.read(p, "controls");
    return isHole(c) ? c : c.map((x) => ({ ref: x.ref, source: p.id as Control["source"] }));
  },
});

/** An activity opens when an earlier sibling has written what it reads. One that reads nothing of a sibling's opens with its parent. */
export const opensOnWhatItReads = rule({
  id: "opens-on-what-it-reads", slot: "trigger", states: "an earlier sibling writes what it reads, else what starts its parent",
  of: (e, tree) => {
    const p = parentOf(e, tree);
    if (p === undefined) return hole("it has no parent");
    const siblings = tree.children(p.id), before = siblings.slice(0, siblings.findIndex((s) => s.id === e.id));
    const made = new Set(all<Output>(before.map((s) => tree.read(s, "outputs"))).map((o) => key(o.record)));
    const own = tree.read(e, "outputs"), writesIt = new Set(isHole(own) ? [] : own.map((o) => key(o.record)));
    const inputs = tree.read(e, "inputs");
    const waits = isHole(inputs) ? [] : inputs.filter((i) => made.has(key(i.record)) && !writesIt.has(key(i.record)));
    return waits.length > 0 ? waits.map((i): Trigger => ({ kind: "event", ref: i.record })) : tree.read(p, "trigger");
  },
});

const words = (r: RecordRef): string => isOwed(r) && r.words !== undefined ? r.words : r.id.replaceAll("-", " ");
/** Entry is what it reads existing, exit is what it writes existing. */
export const readsAndWritesExist = rule({
  id: "reads-and-writes-exist", slot: "conditions", states: "it may start once what it reads exists, and is done once what it writes exists",
  of: (e, tree) => {
    const i = tree.read(e, "inputs"), o = tree.read(e, "outputs");
    if (isHole(o)) return o;
    return [...(isHole(i) ? [] : i.map((x) => `to start: ${words(x.record)} exists`)), ...o.map((x) => `to finish: ${words(x.record)} exists`)];
  },
});

/** The purpose is the one parent output the element serves: the first of the parent's outputs that it writes, or that a sibling makes from what it writes. */
export const servesItsParent = rule({
  id: "serves-its-parent", slot: "purpose", states: "the output of its parent that it serves",
  of: (e, tree) => {
    const p = parentOf(e, tree);
    if (p === undefined) return hole("a person says what the business is for");
    const theirs = tree.read(p, "outputs"), own = tree.read(e, "outputs");
    if (isHole(theirs)) return hole(`the contract of ${p.id} does not say its outputs yet: ${theirs.reason}`);
    if (isHole(own)) return hole(`its own outputs are open: ${own.reason}`);
    const ours = new Set(own.map((x) => key(x.record)));
    const direct = theirs.find((x) => ours.has(key(x.record)));
    if (direct !== undefined) return `the ${words(direct.record)} of ${p.id}`;
    const reader = tree.children(p.id).find((s) => { const i = tree.read(s, "inputs"); return s.id !== e.id && !isHole(i) && i.some((x) => ours.has(key(x.record))); });
    const next = reader === undefined ? undefined : tree.read(reader, "outputs");
    const through = next === undefined || isHole(next) ? undefined : theirs.find((x) => next.some((n) => key(n.record) === key(x.record)));
    return through === undefined ? hole(`nothing it writes reaches an output of ${p.id}`) : `the ${words(through.record)} of ${p.id}`;
  },
});

/** IDEF0's arrows to siblings: whoever reads what it writes, or is held to it. */
export const readersOfWhatItWrites = rule({
  id: "readers-of-what-it-writes", slot: "arrows", states: "each sibling that reads what it writes, or is held to it",
  of: (e, tree) => {
    const p = parentOf(e, tree);
    if (p === undefined) return [];
    const ours = new Set(writes(e, tree).map((o) => key(o.record)));
    return tree.children(p.id).filter((s) => s.id !== e.id).flatMap((s): Arrow[] => {
      const to = s.id as Arrow["to"], held = all<Control>(processes(s, tree).map((x) => tree.read(x, "controls")));
      return [...(reads(s, tree).some((i) => ours.has(key(i.record))) ? [{ to, kind: "input" as const }] : []), ...(held.some((c) => ours.has(key(c.ref))) ? [{ to, kind: "control" as const }] : [])];
    });
  },
});

/** Every rule, by id. */
export const RULES: readonly Rule[] = [
  outputsOfItsProcesses, inputsFromOutside, controlsOfItsProcesses, roleOfItsProcesses, startsOfItsProcesses,
  heldLikeItsParent, opensOnWhatItReads, readsAndWritesExist, servesItsParent, readersOfWhatItWrites,
] as readonly unknown[] as readonly Rule[];
const ruleOf = new Map(RULES.map((r) => [r.id, r]));

const numeric = (a: Element, b: Element): number => a.id.localeCompare(b.id, "en", { numeric: true });
/** The tree a rule reads. */
export const treeOf = (elements: readonly Element[]): Tree => {
  const byId = new Map(elements.map((e) => [e.id, e]));
  const under = new Map<string, Element[]>();
  for (const e of elements) if (e.parent !== null) under.set(e.parent, [...(under.get(e.parent) ?? []), e]);
  for (const xs of under.values()) xs.sort(numeric);
  let makers: Map<string, ElementId[]> | null = null;
  const makersOf = (c: ComputationRef): readonly ElementId[] => {
    if (makers === null) {
      makers = new Map();
      for (const e of elements) {
        const o = e.level < 3 ? hole("computed from its processes") : tree.read(e, "outputs");
        if (!isHole(o)) for (const x of o) if (x.by !== undefined) makers.set(x.by.id, [...(makers.get(x.by.id) ?? []), e.id as ElementId]);
      }
    }
    return makers.get(c.id) ?? [];
  };
  const known = new Map<string, unknown>(), open = new Set<string>();
  const tree: Tree = {
    byId,
    children: (id) => under.get(id) ?? [],
    computedBy: (c) => {
      const made = makersOf(c), top = made.filter((id) => byId.get(id)?.level === 3);
      if (top.length !== 1) return undefined;
      const under = made.filter((id) => id.startsWith(`${top[0]}.`)), last = under.filter((id) => !under.some((x) => x.startsWith(`${id}.`)));
      return last.length === 1 ? last[0] : top[0];
    },
    read: <K extends Ruled>(e: Element, slot: K): ValueOf<K> | Hole => {
      const at = `${e.id}/${slot}`;
      if (known.has(at)) return known.get(at) as ValueOf<K> | Hole;
      const s = e[slot];
      let out: ValueOf<K> | Hole;
      if (isHole(s)) out = s;
      else if (isDerived(s)) {
        const r = ruleOf.get(s.rule.id);
        if (r === undefined || r.slot !== slot) out = hole(`no rule ${s.rule.id} works out ${slot}`);
        else if (open.has(at)) out = hole(`the rule ${r.id} needs its own answer`);
        else { open.add(at); out = r.of(e, tree) as ValueOf<K> | Hole; open.delete(at); }
      } else out = valueOf(s) as ValueOf<K>;
      known.set(at, out);
      return out;
    },
  };
  return tree;
};

/** A slot holding another value under the same tag. */
const refill = (slot: unknown, value: unknown): unknown => isProposed(slot) || isVerified(slot) ? { ...slot, value } : value;
/** A part with the element that computes it filled in, where the module names none. */
const withMaker = (p: PartRef, tree: Tree): PartRef => {
  if (!("computed" in p) || p.from !== undefined) return p;
  const from = tree.computedBy(p.computed);
  return from === undefined ? p : { ...p, from };
};
const objectWithMakers = (o: ElementObject, tree: Tree): ElementObject => ({
  ...o,
  parts: Object.fromEntries(Object.entries(o.parts).map(([name, slot]): [string, PartSlot] => {
    const v = valueOf(slot);
    if (v === undefined) return [name, slot];
    const filled = Array.isArray(v) ? v.map((p: PartRef) => withMaker(p, tree)) : withMaker(v as PartRef, tree);
    return [name, refill(slot, filled) as PartSlot];
  })),
});
/** The parts that name a computation, no element, and nothing code can find that computes it. */
export const unmadeParts = (elements: readonly Element[]): string[] => {
  const tree = treeOf(elements);
  return elements.flatMap((e) => [valueOf(e.object), ...((e.also === undefined ? undefined : valueOf(e.also)) ?? [])].flatMap((o) => o === undefined ? [] : Object.entries(o.parts).flatMap(([name, slot]) => {
    const v = valueOf(slot);
    const parts: readonly PartRef[] = v === undefined ? [] : Array.isArray(v) ? v : [v as PartRef];
    return parts.flatMap((p) => "computed" in p && p.from === undefined && tree.computedBy(p.computed) === undefined ? [`${e.id} ${name}: no one process computes ${p.computed.id}, and the part names no element`] : []);
  })));
};

/** An element with every rule worked out: a value the rule gives is a suggestion, as the slots it is read from are. */
export const resolved = (e: Element, tree: Tree): Element => {
  const out: Record<string, unknown> = { ...e };
  for (const slot of RULED) {
    const s = e[slot];
    if (!isDerived(s)) continue;
    const v = tree.read(e, slot);
    out[slot] = isHole(v) ? v : proposed(v, s.rule.states);
  }
  const o = valueOf(e.object), also = e.also === undefined ? undefined : valueOf(e.also);
  if (o !== undefined) out.object = refill(e.object, objectWithMakers(o, tree));
  if (also !== undefined) out.also = refill(e.also, also.map((x) => objectWithMakers(x, tree)));
  return out as Element;
};
/** Every element with its rules worked out. */
export const resolvedAll = (elements: readonly Element[]): readonly Element[] => { const tree = treeOf(elements); return elements.map((e) => resolved(e, tree)); };
