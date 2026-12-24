// Which records belong to a program's subject, and whether a subject still gets runs (docs/master/B15-programs/one-run-per-subject.md).
// A program that names a `subject` runs once for each live record of that type. A record belongs
// to a subject when it is the subject, or when it names it: by a field the data model declares as a reference to the
// subject's type, in the `basis` of a request, which names any record as `<type>/<id>`, or in the reasons of a decision,
// which cite any record by its file. Nothing here is stored; both answers are worked out from the record on every read.
// Pure, apart from the data model and the route table, which a process reads once.
//
// Not built: belonging through another record. A record that names a reply, and the reply its case, does not belong to
// the case until it names the case itself.

import type { RecordHandle } from "../../records/record-type.ts";
import { readDataModel } from "../../records/index.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { BLOCKS } from "../kinds/blocks.ts";
import { statusIn } from "../kinds/record-kind.ts";
import { filesOf } from "./acts.ts";
import type { Rec } from "./program.ts";

/** A record type, by the one part of its handle that is read here. */
type Named = Pick<RecordHandle, "id">;

let model: ReadonlyMap<string, readonly { readonly field: string; readonly to: string }[]> | null = null;
/** The fields of a record type the data model declares as references. */
const refsOf = (type: string) => (model ??= new Map(readDataModel().records.map((r) => [r.id, r.refs ?? []]))).get(type) ?? [];

/** The words at a declared field, such as `case` or `includes[].id`. A list on the way is read item by item. Pure. */
const wordsAt = (value: unknown, field: string): readonly string[] =>
  field.replaceAll("[]", "").split(".").reduce<readonly unknown[]>((at, key) => at.flatMap((v) => {
    const next = v !== null && typeof v === "object" ? (v as Record<string, unknown>)[key] : undefined;
    return Array.isArray(next) ? next : [next];
  }), [value]).filter((v): v is string => typeof v === "string");

/** Whether a record of this type can name a subject at all: it is the subject's own type, or it has a declared way to name one. */
export const canName = (subject: Named, type: string): boolean =>
  type === subject.id || type === Request.id || type === DecisionRecord.id || refsOf(type).some((r) => r.to === subject.id);

/** The records of a type a decision's reasons cite, by id: `support/cases/c1.json` cites case c1, and `products/kettle.json` or its route `product/kettle` the product kettle. A file further down is another record's. */
const citedBy = (subject: Named, decision: unknown): readonly string[] => wordsAt(decision, "reasons[].citations[].ref").flatMap((ref) => filesOf(subject as RecordHandle).flatMap((file) => {
  const [before = "", after = ""] = file.split("*"), at = ref.endsWith(after) ? ref.slice(0, ref.length - after.length) : ref;
  const id = file.includes("*") && at.startsWith(before) ? at.slice(before.length) : "";
  return id && !id.includes("/") ? [id] : [];
}));

/** The subjects a record belongs to, by id: itself, or each one it names. Empty when it names none. */
export const ownersOf = (subject: Named, type: string, r: Rec): ReadonlySet<string> => new Set(type === subject.id ? [r.id] : [
  ...refsOf(type).filter((ref) => ref.to === subject.id).flatMap((ref) => wordsAt(r.value, ref.field)),
  ...(type === Request.id ? wordsAt(r.value, "basis").filter((b) => b.startsWith(`${subject.id}/`)).map((b) => b.slice(subject.id.length + 1)) : []),
  ...(type === DecisionRecord.id ? citedBy(subject, r.value) : []),
]);

/** Every record this one names by a declared reference, as `<type>/<id>`. */
const namedIn = (type: string, value: unknown): readonly string[] => refsOf(type).flatMap((ref) => wordsAt(value, ref.field).map((id) => `${ref.to}/${id}`));

/** Whether a record is about the same thing as a subject: the subject names it, or both name one record, such as the product a standard and an order are for. Two subjects for one product are. */
export const sameThing = (subject: Named, s: Rec, type: string, r: Rec): boolean => {
  const names = new Set(namedIn(subject.id, s.value));
  return names.has(`${type}/${r.id}`) || namedIn(type, r.value).some((n) => names.has(n));
};

/**
 * Whether a subject still gets runs: its lifecycle has not reached a state nothing leaves. A type with no declared
 * lifecycle, and a status the lifecycle does not know, never end.
 */
export const isLive = (subject: Named, r: Rec): boolean => {
  const block = BLOCKS.find((b) => b.record === subject.id && b.list === null);
  const at = block ? statusIn(block, r.value) : null;
  return at === null || block?.states[at]?.absorbing !== true;
};
