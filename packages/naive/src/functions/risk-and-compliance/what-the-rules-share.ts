// What the rules of this function's activities share: reading the records a run handed them, naming a request, and
// leaving out what an earlier run already wrote. Each step is an Effect (EE-542), so a rule reads as one program.

import { Effect } from "effect";
import type { ElementId } from "../../core/element-id.ts";
import { placeOf, type TypedHandle } from "../../engine/program/acts.ts";
import type { Facts } from "../../engine/program/program.ts";
import { type About, requestIdFor } from "../../engine/program/request-id.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { AuditFinding } from "../../records/types/audit-finding.record.ts";
import { Request } from "../../records/types/request.record.ts";
import type { Outcome, Waits } from "./what-an-activity-writes.ts";

/** Every record of a type the run read. The door held each to its schema when it was written. */
export const held = <T>(facts: Facts, type: TypedHandle<T>): Effect.Effect<readonly T[]> =>
  Effect.sync(() => (facts.records.get(placeOf(type)) ?? []).map((r) => r.value as T));

/** The quarter a day is in, such as `2027-q2`. */
export const quarterOf = (day: string): Effect.Effect<string> => Effect.sync(() => `${day.slice(0, 4)}-q${Math.ceil(Number(day.slice(5, 7)) / 3)}`);
/** The first day of the quarter a day is in. */
export const firstDayOfQuarter = (day: string): Effect.Effect<string> =>
  Effect.sync(() => `${day.slice(0, 4)}-${String(Math.ceil(Number(day.slice(5, 7)) / 3) * 3 - 2).padStart(2, "0")}-01`);

/** An outcome that writes nothing, with why, and what it waits on when it waits. */
export const nothing = (why: string, waits: readonly Waits[] = []): Effect.Effect<Outcome> => Effect.succeed({ records: [], waits, why });

/** What a rule asks for. `wants`, the record it is `on` and the day it is `due` again make the request's id (EE-609, EE-600). */
export type Ask = { readonly wants: Pick<RecordHandle, "id">; readonly on: About; readonly due?: string; readonly about: string; readonly basis: readonly string[] };
/** The requests not raised before, each named after the record wanted and what it is about. One a person has answered is not raised again. */
export const requests = Effect.fnUntraced(function* (facts: Facts, from: ElementId, asks: readonly Ask[]) {
  const had = new Set((yield* held(facts, Request)).map((r) => r.id));
  const records = asks.map(({ wants, on, due, ...ask }) => ({ id: requestIdFor(wants, on, due), ask: { wants: wants.id, ...ask } })).filter(({ id }) => !had.has(id))
    .map(({ id, ask }) => ({ id, value: { id, ...ask, from, raised: facts.today, status: "requested" } }));
  return { records, waits: [], why: `${records.length} of ${asks.length} requests are new` } satisfies Outcome;
});

/** What a rule found, before it is a record. The id names the finding and the day or record it is about, so the same one is written once. */
export type Found = Pick<AuditFinding, "id" | "title" | "criterion" | "condition" | "grade" | "risk" | "owner">;
/** The findings not written before, each open. One a person has closed is not opened again. */
export const findings = Effect.fnUntraced(function* (facts: Facts, found: readonly Found[]) {
  const had = new Set((yield* held(facts, AuditFinding)).map((r) => r.id));
  const records = found.filter((x) => !had.has(x.id)).map((x) => ({ id: x.id, value: { ...x, status: "open" } }));
  return { records, waits: [], why: `${records.length} of ${found.length} findings are new` } satisfies Outcome;
});
