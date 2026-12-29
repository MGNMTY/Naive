// How a second ask joins the request that is already there (the inputs view, EE-345, model ImportRequest.tla,
// OneRequest). A request keeps the element that raised it in `from`, and names in `basis` each element that joined, as
// `<element>@<run>`, which is how importRecord (engine/program/import.ts) names an importer. The router applies the
// join to every ask (router/requests.ts), and an exit check asks `askedBy`. Pure.

import type { Request } from "./types/records.d.ts";

const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Whether an element asked for what a request wants: it raised the request, or it joined one and `basis` names it. Pure. */
export const askedBy = (request: { readonly from?: unknown; readonly basis?: unknown }, element: string): boolean =>
  request.from === element || strings(request.basis).some((b) => b === element || b.startsWith(`${element}@`));

/**
 * A second ask joined to the request that is already there: the first keeps who asked, for what and when, and `basis`
 * gains what the second was raised from and, when nothing in it names the second element yet, that element and its run
 * (the element alone outside a run). Pure.
 */
export const joinRequest = (first: Request, ask: Request, run: string | null): Request => {
  const joined = { ...first, basis: [...new Set([...strings(first.basis), ...strings(ask.basis)])] };
  return askedBy(joined, ask.from) ? joined : { ...joined, basis: [...joined.basis, run === null ? ask.from : `${ask.from}@${run}`] };
};

/** Whether an element beside the one that raised a request has joined it: `basis` then names it, alone or as `<element>@<run>`. Pure. */
const othersJoined = (request: Request): boolean => strings(request.basis).some((b) => /^\d+(\.\w+)+(@|$)/.test(b) && b.split("@")[0] !== request.from);

/**
 * A request as the process that raised it corrects it: its new words stand. When another element has joined, every source
 * already there stays beside the new ones, because nothing says which of them the other brought. Pure.
 */
export const correctRequest = (first: Request, next: Request): Request =>
  othersJoined(first) ? { ...next, basis: [...new Set([...strings(first.basis), ...strings(next.basis)])] } : next;
