// What the activities of 8.5 ask of an input record when they pick their work: whether it still counts, and whether a link
// it carries leads to the thing the work is about. A link that is not filled in says nothing, so it rules nothing out.
import { valuesAt } from "../../../core/field-path.ts";
import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import type { Item } from "../as-specified.ts";

/** The words and numbers a record holds at a path, those of a list one by one, without the empty ones. */
export const at = (r: Rec, path: string): readonly string[] => valuesAt(r.value, path).flat().filter((v) => v !== null && v !== undefined && v !== "").map(String);

const OVER: readonly string[] = ["retired", "deleted", "superseded", "cancelled", "withdrawn", "rejected", "completed", "dropped", "met", "missed", "revoked"];
/** Whether a record still counts: its state does not say that it is over. */
export const counts = (r: Rec): boolean => !at(r, "status").some((s) => OVER.includes(s));

/** Whether a field that may be left empty holds one of these, or is empty. */
export const openOr = (r: Rec, path: string, ...wanted: readonly string[]): boolean => { const has = at(r, path); return has.length === 0 || has.some((x) => wanted.includes(x)); };
/** Whether two records may be about the same thing: they carry the same link, or one of them carries none. */
export const mayShare = (a: Rec, b: Rec, path: string): boolean => { const one = at(a, path), two = at(b, path); return one.length === 0 || two.length === 0 || one.some((x) => two.includes(x)); };

/** The plan of money the business works to: the expected case that covers this month, or the last one there was. */
export const planOfMoney = (budgets: readonly Rec[], today: string): readonly Rec[] => {
  const month = today.slice(0, 7), first = (r: Rec, p: string): string => at(r, p)[0] ?? "";
  const begun = budgets.filter((b) => openOr(b, "scenario", "base") && first(b, "start") <= month).toSorted((a, b) => first(b, "start").localeCompare(first(a, "start")));
  const plan = begun.find((b) => first(b, "end") >= month) ?? begun[0];
  return plan === undefined ? [] : [plan];
};
/**
 * The records an activity made under ids that begin so, for things that are no longer there. No input calls for them any
 * more, so each is worked on once again to say so, and what becomes of it is for its owner.
 */
export const leftBehind = (f: Facts, type: RecordHandle, begins: string, called: readonly Item[]): readonly Rec[] =>
  (f.records.get(placeOf(type)) ?? []).filter((r) => r.id.startsWith(begins) && counts(r) && !called.some((i) => i.about === r.id));
/** The day so many days after another. */
export const daysOn = (today: string, days: number): string => new Date(Date.parse(today.slice(0, 10)) + days * 86_400_000).toISOString().slice(0, 10);

export const LIMIT = "limit-";
/** The id of a need that says what a solution has to live within, made from what sets the limit. */
export const limitId = (from: string): string => `${LIMIT}${from}`;
/** Whether a need says what a solution has to live within, and not what it is for. */
export const isLimit = (r: Rec): boolean => r.id.startsWith(LIMIT);
