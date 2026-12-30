// The units of a return, which both activities of 6.2.4 "Process returns" work with: 6.2.4.1 writes one record for each
// unit of an approved return, and 6.2.4.2 follows each to where it ended up. Pure.

import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../records/types/returned-item.record.ts";
import { held, record } from "../../activity-tasks.ts";

export type Return = ReturnAuthorisation & { readonly id: string };
export type Unit = ReturnedItem & { readonly id: string };

export const approvedReturns = (f: Facts): readonly Return[] => held(f, ReturnAuthorisation).filter((r) => r.status === "approved");
export const unitsOf = (f: Facts, r: Return): readonly Unit[] => held(f, ReturnedItem).filter((u) => u.return === r.id);
/** How many units of each product some lines come to. A record is one whole unit, so a part of one counts as one. */
export const countOf = (lines: readonly { readonly item: string; readonly quantity: number }[]): ReadonlyMap<string, number> => {
  const sums = new Map<string, number>();
  for (const l of lines) if (l.quantity > 0) sums.set(l.item, (sums.get(l.item) ?? 0) + l.quantity);
  return new Map([...sums].map(([item, n]) => [item, Math.ceil(n)]));
};

/** The units of an approved return that have no record. One a person wrote counts, and so does one that was withdrawn. */
export const newUnits = (f: Facts): readonly Rec[] => {
  const taken = new Set(held(f, ReturnedItem).map((u) => u.id));
  return approvedReturns(f).flatMap((r) => [...countOf(r.lines)].flatMap(([item, count]) => {
    const out: Rec[] = [], left = count - unitsOf(f, r).filter((u) => u.item === item).length;
    for (let n = 1; out.length < left; n++) {
      const id = `${r.id}-${item}-${n}`;
      if (taken.has(id)) continue;
      taken.add(id);
      out.push(record({ id, status: "open", item, return: r.id }));
    }
    return out;
  }));
};
