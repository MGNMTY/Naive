/**
 * Who may change what a node says without moving it (design for the kernel, held to models/content-change).
 *
 * A write that changes content is always an event, so a write that keeps the state is never passed unread. A state
 * is settled when it can only be reached through an event a person or a named party fires: the content was approved
 * on the way there. In a settled state only a person changes the content, and an agent's change is held as a draft. In
 * any other state anyone may. In an absorbing state nobody may. This is worked out from the kind's own table, so
 * no kind has to declare it and none can forget to.
 */
import { personOrHeld, type Actor, type MachineTable } from "../../../../kernel/src/machine/machine.ts";

/** The states reached only through a person's or a party's event. Pure. */
export const settledStates = (table: Pick<MachineTable, "states" | "events" | "moves">, initial: string): ReadonlySet<string> => {
  const decides = new Set(table.events.filter((e) => e.by.who === "person" || e.by.who === "party").map((e) => e.kind));
  const open = new Set([initial]);
  // A set visits what is added while it is walked.
  for (const s of open) for (const m of table.moves) if (m.from === s && !decides.has(m.on)) open.add(m.to === "same" ? s : m.to);
  return new Set(table.states.map((x) => x.s).filter((s) => !open.has(s)));
};

export type ContentChange =
  | { readonly then: "pass" | "hold"; readonly event: "amend" | "revise" }
  | { readonly then: "refuse"; readonly rule: "no-row" };

/**
 * What the door says of a content change made in state `from`. It is asked of the state before the write, also when
 * the same write moves the state, so a move anyone may make cannot carry a change to approved content. Pure.
 */
export const changeOf = (table: Pick<MachineTable, "states" | "events" | "moves">, initial: string, from: string, actor: Pick<Actor, "kind">): ContentChange => {
  if (table.states.find((x) => x.s === from)?.absorbing) return { then: "refuse", rule: "no-row" };
  if (!settledStates(table, initial).has(from)) return { then: "pass", event: "amend" };
  return { then: personOrHeld(actor), event: "revise" };
};
