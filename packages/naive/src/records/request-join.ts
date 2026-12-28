// How a second ask joins the request that is already there (the inputs view, EE-345, model ImportRequest.tla,
// OneRequest). A request keeps the element that raised it in `from`, and names in `basis` each element that joined, as
// `<element>@<run>`, which is how importRecord (engine/program/import.ts) names an importer. The router applies the
// join to every ask (router/requests.ts), and an exit check asks `askedBy`. Pure.

import type { Request } from "./types/records.d.ts";

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Whether an element asked for what a request wants: it raised the request, or it joined one and `basis` names it. Pure. */
export const askedBy = (request: { readonly from?: unknown; readonly basis?: unknown }, element: string): boolean =>
  request.from === element || strings(request.basis).some((b) => b === element || b.startsWith(`${element}@`));

/** How the id of a request to look at a record again ends, because something the record rests on changed. request.schema.json holds `answered` to the same ending. */
const LOOK_AGAIN = /--for-changed-since(--[0-9]+)?$/;

/**
 * A second ask joined to the request that is already there: the first keeps who asked, for what and when, and `basis`
 * gains what the second was raised from and, when nothing in it names the second element yet, that element and its run
 * (the element alone outside a run). A request to look at a record again takes the new words of the element that raised it,
 * because a further change is said in the request that is still open (EE-654). Pure.
 */
export const joinRequest = (first: Request, ask: Request, run: string | null): Request => {
  const saysFurther = ask.from === first.from && LOOK_AGAIN.test(first.id);
  const joined = { ...first, ...(saysFurther ? { about: ask.about } : {}), basis: [...new Set([...strings(first.basis), ...strings(ask.basis)])] };
  return askedBy(joined, ask.from) ? joined : { ...joined, basis: [...joined.basis, run === null ? ask.from : `${ask.from}@${run}`] };
};
