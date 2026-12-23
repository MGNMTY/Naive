/**
 * Who may change what a node says without moving it (design for the kernel, held to models/content-change).
 *
 * A write that changes content is always an event, so a write that keeps the state is never passed unread. A state
 * is settled when it can only be reached through an event a person or a named party fires: the content was approved
 * on the way there. In a settled state only a person changes the content, and an agent's change is held as a draft. In
 * any other state anyone may. In an absorbing state nobody may. Where only a named party's event leads there, what the
 * node says is what those people agreed to, and no one person speaks for them: only an event of the kind changes it.
 * This is worked out from the kind's own table, so no kind has to declare it and none can forget to.
 */
import { personOrHeld, type Actor, type Authority, type MachineTable } from "../machine/machine.ts";

type Table = Pick<MachineTable, "states" | "events" | "moves">;

/**
 * The states reached only through an event of one of these, a person's or a party's when none is named. Entering a
 * state enters its parents and its start. A done event decides nothing itself, so it opens its target only when the
 * final states behind it are open. Pure.
 */
export const settledStates = (table: Table, initial: string, by: readonly Authority["who"][] = ["person", "party"]): ReadonlySet<string> => {
  const decides = new Set(table.events.filter((e) => by.includes(e.by.who)).map((e) => e.kind));
  const shape = new Map(table.states.map((x) => [x.s, x.nested]));
  const inside = (s: string): readonly string[] => table.states.filter((x) => x.nested?.parent === s).map((x) => x.s);
  const open = new Set<string>();
  const enter = (s: string): void => {
    if (open.has(s)) return;
    open.add(s);
    const at = shape.get(s);
    if (at?.parent !== undefined) enter(at.parent);
    if (at?.type === "compound") enter(at.initial);
    if (at?.type === "parallel") inside(s).forEach(enter);
  };
  const ends = (s: string): boolean => shape.get(s)?.type === "parallel" ? inside(s).every(ends) : inside(s).some((k) => shape.get(k)?.type === "final" && open.has(k));
  const free = (on: string): boolean => on.startsWith("done.") ? ends(on.slice("done.".length)) : !decides.has(on);
  enter(initial);
  for (let size = 0; size !== open.size;) {
    size = open.size;
    for (const m of table.moves) if (m.to !== "same" && open.has(m.from) && free(m.on)) enter(m.to);
  }
  return new Set(table.states.map((x) => x.s).filter((s) => !open.has(s)));
};

export type ContentChange =
  | { readonly then: "pass" | "hold"; readonly event: "amend" | "revise" }
  | { readonly then: "refuse"; readonly rule: "no-row" | "frozen" };

/**
 * What the door says of a content change made while the node is in the states `from`. It is asked of the states before
 * the write, also when the same write moves the node, so no move carries a change to approved content. Pure.
 */
export const changeOf = (table: Table, initial: string, from: readonly string[], actor: Pick<Actor, "kind">): ContentChange => {
  if (table.states.some((x) => x.absorbing && from.includes(x.s))) return { then: "refuse", rule: "no-row" };
  const agreed = settledStates(table, initial, ["party"]);
  if (from.some((s) => agreed.has(s))) return { then: "refuse", rule: "frozen" };
  const settled = settledStates(table, initial);
  if (!from.some((s) => settled.has(s))) return { then: "pass", event: "amend" };
  return { then: personOrHeld(actor), event: "revise" };
};
