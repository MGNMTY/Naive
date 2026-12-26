// How a request is named (docs/master/B8-inputs-import-fail-request/README.md, section 4.3): after the record type
// wanted and, when the want is about a record, after that record. Never after the activity that asks, so two activities
// with one want name one request, and one activity with two wants names two.
//
//   requestIdFor(PolicyException)                                      wants-policy-exception
//   requestIdFor(PolicyException, { type: Policy, id: "expenses" })    wants-policy-exception--policy--expenses

import { Refused } from "../../core/effect/errors.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { Rec } from "./program.ts";

/** A record type, by the one part of its handle that is read here. */
type Named = Pick<RecordHandle, "id">;
/** The record a want is about, as a program names its own subject: its type and its id. */
export type About = { readonly type: Named; readonly id: string };
/** What a request's name says: the record type wanted, and the record it is about, or null when any record of the type will do. */
export type Want = { readonly wants: string; readonly about: { readonly type: string; readonly id: string } | null };

const notBuilt = (): never => { throw new Refused({ rule: "not-built", message: "not built (request-names)" }); };

/** The id of the one request for a record type, about a record when one is named. A person is never named: a request about somebody names the record that is about them. Pure. */
export const requestIdFor = (_type: Named, _about?: About): string => notBuilt();

/** What a request's name says it wants, or null for a name `requestIdFor` did not make. Pure. */
export const wantIn = (_id: string): Want | null => notBuilt();

/** Whether a new record of a type answers the request with this name: it asks for any record of the type, or for one about a record that this one names. Pure. */
export const isAnsweredBy = (_request: string, _type: Named, _record: Rec): boolean => notBuilt();
