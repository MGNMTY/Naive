// What the activities of 8.1 share when they pick the records their work calls for: which states still count, how a link
// from one record to another narrows the choice, and the ids one activity gives a record that another one looks for.
import { valuesAt } from "../../../core/field-path.ts";
import { sha256 } from "../../../core/line-hash.ts";
import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";

/** The words a record says at a path, empty ones left out. */
export const said = (r: Rec, path: string): readonly string[] => valuesAt(r.value, path).filter((v): v is string => typeof v === "string" && v !== "");
/** Every record of a type, whatever its state, as a link may name one that no longer counts. */
export const every = (f: Facts, type: RecordHandle): readonly Rec[] => f.records.get(placeOf(type)) ?? [];

const OVER: ReadonlySet<string> = new Set(["retired", "withdrawn", "cancelled", "deleted", "dropped", "superseded", "met", "missed", "done", "completed", "void", "rejected"]);
/** Whether a record still counts: nobody has ended it, dropped it or taken it back. */
export const stands = (r: Rec): boolean => !said(r, "status").some((s) => OVER.has(s));
/** Whether a service or a system is in use. One that is only proposed is not there yet. */
export const inUse = (r: Rec): boolean => stands(r) && !said(r, "status").includes("proposed");
/** Whether a record says one of these at a path, or says nothing there. */
export const saysOr = (r: Rec, path: string, ...words: readonly string[]): boolean => { const own = said(r, path); return own.length === 0 || own.some((w) => words.includes(w)); };

/** Whether a reference names a record: by its id, or by one of a goal's measures, with or without the goal before it. */
const names = (ref: string, to: Rec): boolean => ref === to.id || ref.startsWith(`${to.id}/`) || said(to, "measures[].id").includes(ref);
/** Whether links let a record in. Links that name no record there is say nothing, so they keep none out. */
export const letsIn = (refs: readonly string[], to: Rec, all: readonly Rec[]): boolean => refs.some((x) => names(x, to)) || !refs.some((x) => all.some((r) => names(x, r)));

/** Whether a need still counts and bears on the business's systems. One that names no function may. */
export const isNeedOfIt = (r: Rec): boolean => { const who = said(r, "constrains[]"); return stands(r) && (who.length === 0 || who.some((x) => /^it\b/i.test(x))); };
/** Whether a project is work on systems, or on how people work with them. */
export const isWorkOnIt = (r: Rec): boolean => stands(r) && saysOr(r, "kind", "it", "process");

/** The start of the id of an aim IT sets for the systems. */
export const AIM = "systems-aim";
/** The records IT drew up itself, told by the start of their id, or all of them where it drew up none. */
export const ownFirst = (rs: readonly Rec[], start: string): readonly Rec[] => { const own = rs.filter((r) => r.id.startsWith(start)); return own.length ? own : rs; };

/** The id of the need for a figure a service has to keep. */
export const FIGURE = "service-figure-for-";
/** The needs that can be about a service: the one written for it, and those that are written for no service. */
export const needsOf = (service: Rec, needs: readonly Rec[]): readonly Rec[] => needs.filter((r) => isNeedOfIt(r) && (!r.id.startsWith(FIGURE) || r.id === `${FIGURE}${service.id}`));

/** The id of the promise about a service. */
export const PROMISE = "promise-about-";
/** Whether a promise is made inside the business. */
export const isInside = (r: Rec): boolean => stands(r) && saysOr(r, "kind", "internal");
/** The services a promise is about: the one its id or its name says, or all where it says none of them. */
export const servicesOf = (promise: Rec, services: readonly Rec[]): readonly Rec[] => {
  if (promise.id.startsWith(PROMISE)) return services.filter((s) => promise.id === `${PROMISE}${s.id}`);
  const same = services.filter((s) => said(s, "name").some((n) => said(promise, "name").includes(n)));
  return same.length ? same : services;
};
/** Whether a reading can be about a service: it names it, or it names no part of the business. */
export const readsOn = (reading: Rec, service: Rec): boolean => saysOr(reading, "entity", service.id, ...said(service, "name")) && saysOr(reading, "scenario", "actual");

/** What a document was built from: each record it rests on, by its id, with the hash of the file as the store writes it. */
export const builtFrom = (from: readonly (readonly [RecordHandle, readonly Rec[]])[]): readonly { readonly record: string; readonly sha256: string }[] =>
  from.flatMap(([, rs]) => rs.map((r) => ({ record: r.id, sha256: sha256(`${JSON.stringify(r.value, null, 2)}\n`) })));
