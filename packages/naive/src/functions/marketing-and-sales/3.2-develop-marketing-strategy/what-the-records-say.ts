// How the activities of process group 3.2 read the business's records, and how code tells whether words a worker wrote
// still rest on them. A decision or a schedule keeps no list of the versions it was drawn from, so the words have to hold
// the values they come from: a changed value is then missing from them, and code sees that without knowing any wording.
// Everything here is pure.
import { placeOf, type TypedHandle } from "../../../engine/program/acts.ts";
import type { Facts } from "../../../engine/program/program.ts";

/** Every record of a type that a program reads, with its id. */
export const all = <T>(f: Facts, type: TypedHandle<T>): readonly (T & { readonly id: string })[] =>
  (f.records.get(placeOf(type)) ?? []).map((r) => ({ ...r.value, id: r.id }) as unknown as T & { readonly id: string });
