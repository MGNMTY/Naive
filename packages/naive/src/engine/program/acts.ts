// A verb that runs (docs/master/B15-programs/work-that-runs-alone.md, section 1). At the task level a verb is an act over a
// record type, named by its imported handle: `create(Opportunity)` makes a record that does not exist yet, and
// `modify(SupportCase, ["severity"])` changes only the named fields of one that does. A task carries its act, and the
// runner holds it: a create leaves a record that is there already as it stands (in a rerun, a step makes a new version of what
// it made before: ./beside.ts), and a modify refuses a record that is
// not there or a change to a field it does not own. The act also says which task a call for a record reaches (./call.ts).

import type { RecordHandle } from "../../records/record-type.ts";
import { resolve, routes } from "../../records/routes/routes.ts";
import { Refused } from "../../core/effect/errors.ts";
import { placeRouteOf } from "./facts.ts";

/** A handle that keeps its record's TypeScript type, so an act's fields are checked by the compiler. */
export type TypedHandle<T> = RecordHandle & { readonly view: () => { readonly Type: T } };
/** A field name of a record type. */
export type FieldOf<T> = Extract<keyof T, string>;

/**
 * How the ids of the records an act may write begin. Several processes write one record type, such as a decision, and each
 * changes only its own. A process that says how its records are named is refused any other, so two of them never meet on one.
 * One that can't list the names of its own says with `notIds` which records it leaves alone.
 */
type Names = { readonly ids?: readonly [string, ...string[]]; readonly notIds?: readonly [string, ...string[]] };
/** In which states a task changes a record (EE-646): only while `field` is one of `is`. With `leaves`, its change is the hand-over, and leaves the record in one of those states and no other. */
export type While = { readonly field: string; readonly is: readonly [string, ...string[]]; readonly leaves?: readonly [string, ...string[]] };
/** The same, held to the fields of the type and the states it has. */
type WhileOf<T> = { [K in FieldOf<T>]: { readonly field: K; readonly is: readonly [StateOf<T, K>, ...StateOf<T, K>[]]; readonly leaves?: readonly [StateOf<T, K>, ...StateOf<T, K>[]] } }[FieldOf<T>];
type StateOf<T, K extends keyof T> = Extract<T[K], string>;
/** A create: the record type, the place its records are kept, and the field that says what a new record is about. */
export type CreateAct = { readonly act: "create"; readonly record: RecordHandle; readonly place: string; readonly about: string; /** The record type of which it asks for changes after the hand-over (./change-after.ts). */ readonly asksChangeOf?: string } & Names;
/** A modify: the record type, its place, and the only fields the task may change. With `raisedHere` it changes only records an element of its own process raised (their `from`). */
export type ModifyAct = { readonly act: "modify"; readonly record: RecordHandle; readonly place: string; readonly owns: readonly [string, ...string[]]; readonly raisedHere?: true; readonly while?: While; /** Fields it does not change and that must stand as the task read them, because its answer is an answer to them. */ readonly asRead?: readonly string[]; /** The record type whose requests for a change it closes (./change-after.ts). */ readonly closes?: string } & Names;
export type Act = CreateAct | ModifyAct;

/** The route table, read once: a program's tasks each name a record type, and the table does not change while a process runs. */
let table: ReturnType<typeof routes> | null = null;

/** The place a record type's records are read from, such as `support/cases`, worked out from the route table and never written by hand. */
export const placeOf = (type: RecordHandle): string => {
  const place = placeRouteOf(table ??= routes(), type.id);
  if (place === null) throw new Refused({ rule: "program-definition", message: `${type.id} has no route, so no program can read or write it` });
  return place;
};

/** Kept once asked for: the route table is Naive's own code, and building it for every reason of every decision made a run eight times slower. */
const known = new Map<string, readonly string[]>();
/** The files a record type's records are kept in, each with `*` where the id stands, such as `support/cases/*.json`. A type may have more than one: a product is read from `product/` and from `products/`. */
export const filesOf = (type: RecordHandle): readonly string[] => {
  const files = known.get(type.id) ?? resolve(placeOf(type)).r?.files ?? [];
  known.set(type.id, files);
  return files;
};

/** Makes a record that does not exist yet. `about` is the field that names what the record is about, its own id when unset. */
export const create = <T>(record: TypedHandle<T>, about: FieldOf<T> | "id" = "id", names: Names = {}): CreateAct => ({ act: "create", record, place: placeOf(record), about, ...names });

/** Changes the named fields of a record that exists, and nothing else of it. A process that hands the record on says in which states it still changes it (`while`). */
export const modify = <T>(record: TypedHandle<T>, owns: readonly [FieldOf<T>, ...FieldOf<T>[]], says: Names & { readonly while?: WhileOf<T> } = {}): ModifyAct => ({ act: "modify", record, place: placeOf(record), owns, ...says as Names & { readonly while?: While } });

/** Why an act may not write a record with this id, or null when it may. Pure. */
export const misnamed = (a: Act | undefined, id: string): string | null => {
  const begins = (starts: readonly string[]): boolean => starts.some((start) => id.startsWith(start));
  if (a?.ids && !begins(a.ids)) return `the task writes only a ${a.record.id} whose id begins with ${a.ids.join(" or ")}, and ${id} does not`;
  return a?.notIds && begins(a.notIds) ? `the task leaves alone a ${a.record.id} whose id begins with ${a.notIds.join(" or ")}, and ${id} does` : null;
};

/** Changes the named fields of a record an element of the task's own process raised, so two processes that each correct what they asked for never meet on one record. */
export const modifyRaised = <T extends { readonly from?: unknown }>(record: TypedHandle<T>, owns: readonly [FieldOf<T>, ...FieldOf<T>[]]): ModifyAct => ({ ...modify(record, owns), raisedHere: true });

/**
 * A record type of which a task reads only what its own process wrote before, such as the figure it kept last month: the
 * records whose ids begin as given, or with `raisedHere` those an element of its process raised (their `from`).
 */
export type OwnRecords = { readonly own: RecordHandle; readonly ids: readonly [string, ...string[]] } | { readonly own: RecordHandle; readonly raisedHere: true };
/** Reads back the records the task's process named so. The runner hands the task no other, so another process that writes the type gives it nothing new to do. */
export const own = (type: RecordHandle, ids: readonly [string, ...string[]]): OwnRecords => ({ own: type, ids });
/** Reads back the records the task's process raised, such as its requests, whatever they are named. */
export const ownRaised = <T extends { readonly from?: unknown }>(type: TypedHandle<T>): OwnRecords => ({ own: type, raisedHere: true });

const processOf = (element: string): string => element.split(".").slice(0, 3).join(".");
/** Why a task may not change a record under a `raisedHere` act: another process raised it. Null when it may. Pure. */
export const raisedElsewhere = (a: Act | undefined, value: Readonly<Record<string, unknown>> | null | undefined, task: string): string | null =>
  a?.act !== "modify" || !a.raisedHere || !value || (typeof value["from"] === "string" && processOf(value["from"]) === processOf(task)) ? null
    : `the task changes only a ${a.record.id} its own process raised, and ${typeof value["from"] === "string" ? `${value["from"]} raised this one` : "this one does not say who raised it"}`;

/**
 * Why a task may not change a record in the state it is in, or null when it may (EE-646). It is asked of the live record at
 * the write itself, so a process that read the record before it was handed on is refused too. Pure.
 */
export const handedOn = (a: Act | undefined, live: Readonly<Record<string, unknown>> | null | undefined, next: Readonly<Record<string, unknown>>): string | null => {
  if (a?.act !== "modify" || !a.while) return null;
  const { field, is, leaves } = a.while, now = live?.[field], then = next[field];
  if (live && !is.includes(String(now))) return `the task changes a ${a.record.id} only while its ${field} is ${is.join(" or ")}, and it is ${String(now)}`;
  return leaves && !leaves.includes(String(then)) ? `the task hands a ${a.record.id} on with its ${field} at ${leaves.join(" or ")}, and it would be ${String(then)}` : null;
};
/** Whether a record is one the task's own process wrote, as `own` or `ownRaised` says it. Pure. */
export const isOwnRecord = (o: OwnRecords, r: { readonly id: string; readonly value: Readonly<Record<string, unknown>> }, task: string): boolean =>
  "ids" in o ? o.ids.some((start) => r.id.startsWith(start)) : typeof r.value["from"] === "string" && processOf(r.value["from"]) === processOf(task);

/** What an act answers about one write: go on, leave the record that is there as it stands, or refuse with the reason. */
export type ActAnswer = { readonly go: "write" } | { readonly go: "there-already" } | { readonly go: "refuse"; readonly why: string };

/**
 * Whether an act allows a write, from the record as it stands (null when there is none), as it would be, and as the task
 * read it. A field that changed since the task read it is not written over, whoever changed it, and a record that
 * already says all of it is left alone, so a resumed run writes nothing twice. Pure.
 */
export const allows = (a: Act, was: Readonly<Record<string, unknown>> | null, next: Readonly<Record<string, unknown>>, read: Readonly<Record<string, unknown>> | null = was): ActAnswer => {
  if (a.act === "create") return was === null ? { go: "write" } : { go: "there-already" };
  if (was === null) return { go: "refuse", why: `modify changes a ${a.record.id} that exists, and there is none` };
  const owned = new Set<string>(a.owns);
  const strayed = [...new Set([...Object.keys(was), ...Object.keys(next)])].filter((k) => !owned.has(k) && JSON.stringify(was[k]) !== JSON.stringify(next[k]));
  if (strayed.length) return { go: "refuse", why: `the task owns ${a.owns.join(", ")} of ${a.record.id} and changed ${strayed.join(", ")}` };
  const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
  if (a.owns.every((k) => same(was[k], next[k]))) return { go: "there-already" };
  const moved = read === null ? [] : [...a.owns.filter((k) => !same(was[k], read[k]) && !same(was[k], next[k])), ...(a.asRead ?? []).filter((k) => !same(was[k], read[k]))];
  return moved.length ? { go: "refuse", why: `${moved.join(", ")} changed since the task read ${a.record.id}, so it is not written over` } : { go: "write" };
};

/**
 * A changed record as it is written over the record as it stands: a field the act does not name, which the task left as it
 * read it, is taken from what stands now, so the second of two processes that share a record keeps what the first wrote
 * (EE-608). A field the task set itself stays as the task set it, for `allows` to judge. Pure.
 */
export const keepingOthers = (a: Act, read: Readonly<Record<string, unknown>>, now: Readonly<Record<string, unknown>>, next: Readonly<Record<string, unknown>>): Readonly<Record<string, unknown>> => {
  const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
  const theirs = a.act !== "modify" ? [] : [...new Set([...Object.keys(read), ...Object.keys(now)])].filter((k) => !(a.owns as readonly string[]).includes(k) && same(next[k], read[k]) && !same(now[k], read[k]));
  if (!theirs.length) return next;
  const kept = new Set(theirs);
  return { ...Object.fromEntries(Object.entries(next).filter(([k]) => !kept.has(k))), ...Object.fromEntries(theirs.flatMap((k) => k in now ? [[k, now[k]]] : [])) };
};

/**
 * Whether a person's yes to a draft the door holds may go live. It is held against the draft they were shown, not against
 * the live record: they may change only the fields their task owns, and a yes that changes nothing still makes the draft
 * live. Whether the live record changed since the draft was written is the door's to say (`acceptBaseEffect` in router/router.ts). Pure.
 */
export const allowsHeld = (a: Act | undefined, draft: Readonly<Record<string, unknown>>, live: Readonly<Record<string, unknown>> | null, next: Readonly<Record<string, unknown>>): ActAnswer => {
  const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y), keys = [...new Set([...Object.keys(draft), ...Object.keys(next)])];
  if (live !== null && [...new Set([...Object.keys(live), ...Object.keys(next)])].every((k) => same(live[k], next[k]))) return { go: "there-already" };
  const strayed = a?.act === "modify" ? keys.filter((k) => !(a.owns as readonly string[]).includes(k) && !same(draft[k], next[k])) : [];
  if (a?.act === "modify" && strayed.length) return { go: "refuse", why: `the task owns ${a.owns.join(", ")} of ${a.record.id} and changed ${strayed.join(", ")}` };
  return { go: "write" };
};
