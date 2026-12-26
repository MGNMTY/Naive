// A request is named after the record wanted and what it is about, and never after the activity that asks. One
// function makes the name (requestIdFor in packages/naive/src/engine/program/request-id.ts), and this check finds each
// request a function names in any other way. A name a model chooses is one of them.
//
// It reads every file under packages/naive/src/functions but the tests and the element modules, and finds two things:
// a request written out (an object with `id`, `wants` and `from` or `about`) whose id is not a call of requestIdFor, or
// a constant holding one; and a task whose model writes requests and that never calls requestIdFor.
//
// The names on main when the check started are in request-names.json, by process and by how the name is made. The list
// may only shrink.
//
//   node packages/naive/src/checks/check-request-names.ts           check
//   node packages/naive/src/checks/check-request-names.ts --lower   print the list lowered to today's names, never raised
//
// What it does not see: a request put together from pieces, with its id set in another place than its `wants`, and one a
// plain helper returns under a type. It does not say whether the subject a function picks is the right one.
import type { Places } from "./check-program-places.ts";
import { Refused } from "../core/effect/errors.ts";

export const BASELINE = "packages/naive/src/checks/request-names.json";
export type Baseline = { readonly says: string; readonly names: Places };
/** One request named another way: where it is, the process it belongs to, and how its name is made. */
export type Found = { readonly file: string; readonly line: number; readonly process: string; readonly place: string };

const notBuilt = (): never => { throw new Refused({ rule: "not-built", message: "not built (request-names)" }); };

/** Every request of one file whose id requestIdFor did not make. Pure. */
export const namesIn = (_file: string, _text: string): Found[] => notBuilt();

/** Each way of naming used more often than the list allows, and each entry the code has gone below. Pure. */
export const nameProblems = (_found: readonly Found[], _listed: Places): string[] => notBuilt();
