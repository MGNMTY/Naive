// What the door asks of two nodes that are said to be one thing, at the moment the join, the settling or the part lands.
// Pure. Each rule is a constant of the model same-thing, and leaving one out is a bug path there.

import { runsOwed } from "../durable/owed.ts";
import { brings, compare, joinsOf, SAME, standsFor, type Compared, type Same, type SameData } from "../graph/same.ts";
import { parseNodeId, type Actor, type KindId, type NodeId } from "../machine/machine.ts";
import type { Envelope, Line } from "../ports/timeline.ts";
import { firedName, type Model, type World } from "../reads/index.ts";
import { RUN, runNode } from "../runs/run-key.ts";

/** What only the lines say. The door reads it when an envelope joins two nodes, and at no other time. */
export interface FromLines { readonly source: string; readonly lines: readonly Line[]; /** The nodes with a part that no longer opens. */ readonly erased: ReadonlySet<string> }
export interface Problem { readonly rule: "guard" | "subject-moved" | "authority"; readonly why: string }

/** Why an event on this node is refused though its kind would take it: somebody joined it to another. */
export const readsAsAnother = (node: NodeId, world: World): string | null => {
  const kept = standsFor(world.own).get(node);
  return kept === undefined ? null : `${node} was joined to ${kept}, so act on ${kept}, or part them first`;
};

/** The first run of a node's work that has not ended, also one nobody has started yet. */
const underWay = (node: NodeId, world: World, model: Model, { source, lines }: FromLines): NodeId | null => {
  const over = (run: NodeId): boolean => { const own = world.own.get(run), stage = own && model.kinds.get(RUN)?.stageOf(own.s); return stage === "done" || stage === "gone"; };
  return runsOwed(source, lines, world.fired).filter((k) => k.node === node).map(runNode).find((run) => !over(run)) ?? null;
};

const joinProblem = (id: NodeId, pair: Same, said: Compared, world: World, model: Model, from: FromLines | undefined): Problem | null => {
  const no = (why: string): Problem => ({ rule: "guard", why }), { kept, other } = pair, kindOf = (x: NodeId) => parseNodeId(x)!.kind as KindId;
  if (kindOf(kept) !== kindOf(other)) return no(`${kept} and ${other} are of two kinds`);
  if (!model.kinds.get(kindOf(kept))?.joinable) return no(`a ${kindOf(kept)} is never joined to another: its kind does not say it may be`);
  const read = compare(world.own, pair);
  if (!read) return no(`nothing was written of ${world.own.has(kept) ? other : kept}`);
  for (const j of joinsOf(world.own)) {
    if (j.parted !== null || j.id === id) continue;
    if (j.same.other === other || j.same.other === kept) return no(`${j.same.other} is joined to ${j.same.kept} already, so part ${j.id} first`);
    if (j.same.kept === other) return no(`${j.same.other} is joined to ${other}, so keep ${other}, or part ${j.id} first`);
  }
  if (!from) return no("nobody can tell whether work is under way");
  const gone = [kept, other].find((x) => from.erased.has(x));
  if (gone) return no(`somebody ${gone} is about was erased, so it is joined to nothing`);
  const run = underWay(other, world, model, from);
  if (run) return no(`work that ${other} started has not ended, so cancel or close ${run} first`);
  const moved = said.saw.kept !== read.saw.kept ? kept : said.saw.other !== read.saw.other ? other : null;
  if (moved) return { rule: "subject-moved", why: `${moved} is not as it was read, so read both again` };
  return JSON.stringify([...said.differs].sort()) === JSON.stringify(read.differs) ? null : no(`say what differs between ${kept} and ${other}: ${read.differs.join(", ") || "nothing"}`);
};

/**
 * Why this event of a `same` node is refused, or null. `start` is the model before the envelope: a join, a settling or a
 * part stands alone but for the suggestion it answers, so nothing in one envelope moves what the person read.
 */
export const sameProblem = (e: Envelope["events"][number], payload: unknown, envelope: Envelope, world: World, start: World, model: Model, actor: Actor, keeps: (node: NodeId, actor: Actor) => boolean, from: FromLines | undefined): Problem | null => {
  if (parseNodeId(e.node)?.kind !== SAME || !["join", "settle", "part"].includes(e.event)) return null;
  const data = world.own.get(e.node as NodeId)?.data as SameData | undefined, pair = data?.same;
  if (!pair) return null;
  if (envelope.events.some((x) => x.node !== e.node)) return { rule: "guard", why: `a ${e.event} is signed alone` };
  const not = [pair.kept, pair.other].find((node) => !keeps(node, actor));
  if (not) return { rule: "authority", why: `only whoever keeps ${not} says what it is one thing with, and ${actor.id} does not` };
  if (e.event === "join") return joinProblem(e.node as NodeId, pair, payload as Compared, world, model, from);
  if (e.event === "settle") {
    const may = brings(world.own, model.kinds, pair), unknown = (payload as { settled: readonly string[] }).settled.find((x) => !may.includes(x));
    return unknown === undefined ? null : { rule: "guard", why: `${pair.other} brings no ${unknown}. It brings ${may.join(", ") || "nothing"}` };
  }
  const { starts, leaves } = payload as { starts: readonly string[]; leaves: readonly string[] };
  const passed = start.quiet.filter((f) => f.node === pair.other && f.due > data.joined! && model.kinds.get(parseNodeId(f.node)!.kind)?.effects.some((x) => x.on === f.fires)).map(firedName);
  const unsaid = passed.find((f) => starts.includes(f) === leaves.includes(f)), never = [...starts, ...leaves].find((f) => !passed.includes(f));
  return unsaid !== undefined ? { rule: "guard", why: `while they were joined ${unsaid} passed, so say whether its work starts or is left` }
    : never !== undefined ? { rule: "guard", why: `${never} did not pass while they were joined` } : null;
};
