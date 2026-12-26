// What the programs of process group 3.5 read of the records a run was given, each in its own type. Everything here is pure.
import { filesOf, placeOf, type TypedHandle } from "../../../engine/program/acts.ts";
import type { Check, Facts, Guard } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import type { SalesOrder } from "../../../records/types/sales-order.record.ts";

/** A record in its own type, with the id it is known by. The one reader has checked it against its schema already. */
export type Kept<T> = T & { readonly id: string };

/** Every record of a type the run was given. */
export const all = <T extends object>(f: Facts, type: TypedHandle<T>): readonly Kept<T>[] => (f.records.get(placeOf(type)) ?? []).map((r) => ({ ...(r.value as T), id: r.id }));

/** A record as a request's `basis` names it: `sales-order/<id>`. */
export const refOf = (type: RecordHandle, id: string): string => `${type.id}/${id}`;

/** How a reason names the one record of a type the business keeps in one file, such as its people. */
export const fileOf = (type: RecordHandle): string => filesOf(type)[0] ?? placeOf(type);

/** A guard over the records of some types. `lacks` says which part does not hold yet. */
export const needs = (says: string, on: readonly RecordHandle[], holds: (_f: Facts) => boolean, lacks?: (_f: Facts) => string): Guard => ({ says, reads: on.map(placeOf), holds, ...(lacks ? { lacks } : {}) });

/** An exit check over the records of some types. `wrong` says everything that does not hold yet, and `weaker` what the activity left out. */
export const leaves = (says: string, on: readonly RecordHandle[], wrong: (_f: Facts) => readonly string[], weaker: (_f: Facts) => readonly string[] = () => []): Check => ({
  says, reads: on.map(placeOf),
  check: (f) => {
    const faults = wrong(f), left = weaker(f);
    return faults.length ? { ok: false, why: faults.join("; ") } : { ok: true, why: says, ...(left.length ? { lowers: left.join("; ") } : {}) };
  },
});

/** The quarter a day is in, as an id holds it: `2026-q1`. */
export const quarterOf = (day: string): string => `${day.slice(0, 4)}-q${Math.ceil(Number(day.slice(5, 7)) / 3)}`;

/** The customers named on an order somebody placed and nobody took back. A draft is no order yet, and most shop sales name nobody. */
export const customersOf = (orders: readonly Pick<SalesOrder, "customer" | "status">[]): readonly string[] =>
  [...new Set(orders.flatMap((o) => o.customer && o.status !== "draft" && o.status !== "void" ? [o.customer] : []))].toSorted();
