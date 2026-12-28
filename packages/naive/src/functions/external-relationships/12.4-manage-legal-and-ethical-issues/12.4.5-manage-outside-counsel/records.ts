// Reading records and saying them in words, as every activity of 12.4.5 does. Pure.

import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Party } from "../../../../records/types/party.record.ts";
import type { Party as PartyRecord } from "../../../../records/types/records.d.ts";

/** Every record of a type the run read. */
export const all = <T>(f: Facts, type: RecordHandle): readonly T[] => (f.records.get(placeOf(type)) ?? []).map((r) => r.value as T);
/** A record's route, as the facts of a matter cite it. */
export const routeOf = (type: RecordHandle, id: string): string => `${placeOf(type)}/${id}`;
/** A record as the basis of a request cites it. A run for one matter knows its own requests by it (engine/program/subject.ts), so it is never the route. */
export const basisRef = (type: RecordHandle, id: string): string => `${type.id}/${id}`;
/** The file a record is kept in, as a decision cites it. */
export const fileOf = (type: RecordHandle, id: string): string => `${routeOf(type, id)}.json`;
/** A list as a sentence's part: `a, b and c`. */
export const named = (words: readonly string[]): string => words.length < 3 ? words.join(" and ") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
/** A number and its noun: `1 bill`, `2 bills`. */
export const count = (n: number, noun: string, many = `${noun}s`): string => `${n} ${n === 1 ? noun : many}`;
export const partyName = (f: Facts, id: string): string => all<PartyRecord>(f, Party).find((p) => p.id === id)?.name ?? id;

export type Money = { readonly value: number; readonly currency: string };
/** Sums of money by currency. Two currencies are never added up. */
export const sums = (parts: readonly (Money | undefined)[]): readonly Money[] => {
  const by = new Map<string, number>();
  for (const p of parts) if (p) by.set(p.currency, (by.get(p.currency) ?? 0) + Math.round(p.value * 100));
  return [...by].map(([currency, cents]) => ({ value: cents / 100, currency }));
};
/** Money as a person reads it. */
export const money = (m: Money): string => `${m.value.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(m.value) ? 0 : 2 })} ${m.currency}`;
export const amounts = (ms: readonly Money[]): string => named(ms.map(money));
