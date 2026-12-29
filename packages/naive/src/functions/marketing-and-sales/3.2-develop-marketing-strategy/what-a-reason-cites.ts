// Whether a reason of process group 3.2 says what the records it cites say. A decision keeps no list of the versions it was
// drawn from, so its words have to hold the values they come from: a changed value is then missing from them, and code sees
// that without knowing any wording. Everything here is pure.
import type { Reason } from "../reasons-and-choices.ts";
import { says } from "../what-a-text-says.ts";

const at = (v: unknown, path: string): unknown => path.split(".").reduce<unknown>((x, k) => typeof x === "object" && x !== null ? (x as Readonly<Record<string, unknown>>)[k] : undefined, v);
const isOne = (v: unknown): v is string | number => typeof v === "string" || typeof v === "number";

/** A record that may be cited, by the id a person and a worker know it by. */
export type Citable = ReadonlyMap<string, unknown>;
/**
 * What is wrong with what one reason cites, or null: it names no record, a record that is not there or no longer counts, a
 * field that record does not have, or a field whose value it does not say. Of a list it says every plain value, or the
 * words of one entry when the entries have fields of their own. A field that is one object is for the activity to check.
 */
export const citesWrongly = (r: Pick<Reason, "claim" | "citations">, known: Citable): string | null => {
  const cited = r.citations ?? [];
  if (!cited.length) return `"${r.claim}" names no record`;
  for (const { ref, locator } of cited) {
    if (!known.has(ref)) return `"${r.claim}" rests on ${ref}, which is no record this may rest on now`;
    if (locator === undefined) continue;
    const v = at(known.get(ref), locator);
    if (v === undefined || v === null) return `"${r.claim}" names ${locator} of ${ref}, which says nothing`;
    const values = Array.isArray(v) ? v as readonly unknown[] : [v], plainly = values.filter(isOne), entries = values.filter((x) => Array.isArray(v) && typeof x === "object" && x !== null);
    const unsaid = plainly.find((x) => !says(r.claim, x));
    if (unsaid !== undefined) return `"${r.claim}" names ${locator} of ${ref} and does not say ${JSON.stringify(unsaid)}`;
    const words = entries.flatMap((x) => Object.values(x as object).filter((y): y is string => typeof y === "string" && y.includes(" ")));
    if (words.length && !words.some((w) => says(r.claim, w))) return `"${r.claim}" names ${locator} of ${ref} and quotes nothing of it`;
  }
  return null;
};
