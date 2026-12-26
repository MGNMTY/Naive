// A request to whoever keeps a record 9.2 may not write, raised once for each thing wanted and kept up to date (B15,
// EE-345). It is named after the record wanted and what it is about, so asking twice for one thing leaves one request.
// While nobody has answered it, its words follow the records behind it. An answered one stands, and only a person
// withdraws one. Pure rules, all settled by code.

import { create, modifyRaised } from "../../../engine/program/acts.ts";
import { requestIdFor } from "../../../engine/program/import.ts";
import { task, type ComputeTask, type Facts, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Request } from "../../../records/types/request.record.ts";
import { one, read, type Entry } from "./business.ts";

/** One thing to ask for: the record type, what it is about, the words, and the records it rests on. */
export interface Want { readonly wants: RecordHandle; readonly subject: string; readonly about: string; readonly basis: readonly string[] }
/** The requests one activity keeps, and the record types they may ask for. */
export interface Wanting { readonly from: string; readonly wants: (_f: Facts) => readonly Want[]; readonly types: readonly [RecordHandle, ...RecordHandle[]]; readonly reads: readonly RecordHandle[]; readonly mayRead: readonly RecordHandle[] }

export const requestOf = (w: Want): string => requestIdFor(w.wants, w.subject);
/** The requests this activity raised that nobody has answered yet. */
export const waiting = (f: Facts, from: string): readonly Entry<Request>[] => read(f, Request).filter(({ value: r }) => r.from === from && r.status === "requested");
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const isStale = (w: Want, r: Request): boolean => r.about !== w.about || !same(r.basis ?? [], w.basis);
const raised = (w: Want, from: string, today: string): Request => ({ id: requestOf(w), wants: w.wants.id, about: w.about, from, basis: [...w.basis], raised: today, status: "requested" });
const names = (a: Wanting): { readonly ids: readonly [string, ...string[]] } => { const [first, ...rest] = a.types; return { ids: [`${requestIdFor(first)}-`, ...rest.map((t) => `${requestIdFor(t)}-`)] }; };
/** The activity's own request for a thing while nobody has answered it. */
const mine = (a: Wanting, f: Facts, w: Want): Entry<Request> | undefined => waiting(f, a.from).find((r) => r.id === requestOf(w));

/** The task that raises each request nobody has raised yet. */
export const raiseTask = (a: Wanting, title: string): ComputeTask => task.code.compute({
  title, act: create(Request, "id", names(a)), reads: a.reads, mayRead: [...a.mayRead, Request],
  compute: (f): readonly Rec[] => a.wants(f).filter((w) => !one(f, Request, requestOf(w))).map((w) => ({ id: requestOf(w), value: { ...raised(w, a.from, f.today) } })),
});
/** The task that puts what changed into each request nobody has answered yet. */
export const rewordTask = (a: Wanting, title: string): ComputeTask => task.code.compute({
  title, act: { ...modifyRaised(Request, ["about", "basis"]), ...names(a) }, reads: a.reads, mayRead: [...a.mayRead, Request],
  compute: (f): readonly Rec[] => a.wants(f).flatMap((w) => { const r = mine(a, f, w); return r && isStale(w, r.value) ? [{ id: r.id, value: { ...r.value, about: w.about, basis: [...w.basis] } }] : []; }),
});
/** What is still to do about the requests: one not raised, or one nobody has answered and that is out of date. */
export const unraised = (a: Wanting, f: Facts): readonly string[] => a.wants(f).flatMap((w) => {
  const r = mine(a, f, w);
  return !one(f, Request, requestOf(w)) ? [`the request ${requestOf(w)} is not raised yet`] : r && isStale(w, r.value) ? [`the request ${requestOf(w)} is out of date`] : [];
});
/** Requests that were answered and no longer say what is wanted. They stand, so what is new has to be asked by a person. */
export const overtaken = (a: Wanting, f: Facts): readonly string[] => a.wants(f).flatMap((w) => {
  const r = one(f, Request, requestOf(w))?.value;
  return r && r.from === a.from && r.status !== "requested" && r.about !== w.about ? [`the request ${r.id} is ${r.status} already, and what is wanted now is: ${w.about}`] : [];
});
