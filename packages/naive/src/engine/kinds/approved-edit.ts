// What a person approved stays what they approved (EE-300, the Authority view 5.2). A door that judges only the status
// lets an agent reword an approved record and leave `approved` standing, so the words a person read are not the words
// that go out. This is the one rule every kind's door asks: a state only a person could put the record in holds what it
// says, and an agent's change to it waits for a person. Pure.
//
//   personStates(rows, stages)             the states no agent reaches on its own, by the kind's own table
//   approvedEdit({ past, from, to, … })    the hold on an agent's edit, or null when it changes nothing approved
//
// A state whose stage is `proposed` holds nothing, because it waits on a person again: a stale delivery is reworded.

import { isDeepStrictEqual } from "node:util";
import { editWaits, type Admission } from "../../platform/graph/admit.ts";
import type { Actor } from "../../../../kernel/src/machine/machine.ts";

/** One row of a kind's table, and whether anyone, an agent included, may fire its event. */
export interface OpenRow {
  readonly from: readonly string[];
  readonly to: string;
  readonly anyone: boolean;
}

/** The rule name a held edit carries, which tells the router to give its reason in place of the general one. */
export const APPROVED_EDIT = "approved-edit";

/** When a record last changed, which every write moves and nobody approves. */
const BOOKKEEPING: ReadonlySet<string> = new Set(["updated"]);

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The states no chain of anyone's events reaches from the state a record starts in, less those that wait on a person again. */
export function personStates(rows: readonly OpenRow[], start: string, stages: Readonly<Record<string, string>>): ReadonlySet<string> {
  const reached = new Set([start]);
  for (let grew = true; grew;) {
    grew = false;
    for (const row of rows) {
      if (!row.anyone || !(row.to in stages) || reached.has(row.to) || !row.from.some((s) => reached.has(s))) continue;
      reached.add(row.to);
      grew = true;
    }
  }
  return new Set(Object.keys(stages).filter((s) => !reached.has(s) && stages[s] !== "proposed"));
}

/**
 * The hold on an agent's edit of what a person approved, or null. While the status stays, no field may change. On a
 * move the table lets an agent make, such as fulfilling an approved request, an empty field may be filled and one that
 * held something may not change. A program's own write is held too, because a model may have worded it and nobody said
 * yes to the new words, save in the fields the type says are still open there (`still_open`). A person, and a system that reports what it saw, are not asked.
 */
export function approvedEdit({ past, from, to, before, after, name, except, actor }: {
  readonly past: ReadonlySet<string>; readonly from: string; readonly to: string; readonly before: unknown; readonly after: unknown;
  readonly name: string; readonly except: readonly string[]; readonly actor: Actor;
}): Extract<Admission, { then: "hold" }> | null {
  if (!editWaits(actor) || !past.has(from) || !isObj(before) || !isObj(after)) return null;
  const was = before;
  const now = after;
  const changed = [...new Set([...Object.keys(was), ...Object.keys(now)])]
    .filter((f) => !except.includes(f) && !BOOKKEEPING.has(f) && !isDeepStrictEqual(was[f], now[f]) && (from === to || (was[f] ?? null) !== null));
  if (!changed.length) return null;
  return { then: "hold", events: [], rule: APPROVED_EDIT, why: `${name} is ${from}, which only a person makes it, so an agent's change to ${changed.join(", ")} waits for a person` };
}
