// How the activities of process group 3.2 read the business's records, and how code tells whether words a worker wrote
// still rest on them. A decision or a schedule keeps no list of the versions it was drawn from, so the words have to hold
// the values they come from: a changed value is then missing from them, and code sees that without knowing any wording.
// Everything here is pure.
import { placeOf, type TypedHandle } from "../../../engine/program/acts.ts";
import type { Facts } from "../../../engine/program/program.ts";

/** Every record of a type that a program reads, with its id. */
export const all = <T>(f: Facts, type: TypedHandle<T>): readonly (T & { readonly id: string })[] =>
  (f.records.get(placeOf(type)) ?? []).map((r) => ({ ...r.value, id: r.id }) as unknown as T & { readonly id: string });

const plain = (s: string): string => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** A date as a person may write it: 2026-05-09, 9 May or May 9. */
const datesOf = (v: string): readonly string[] => {
  const [, , month, day] = /^(\d{4})-(\d{2})-(\d{2})/.exec(v) ?? [], name = MONTHS[Number(month) - 1];
  return name === undefined ? [] : [v.slice(0, 10), `${Number(day)} ${name}`, `${name} ${Number(day)}`];
};
/** Whether a text says a value: a number standing by itself, a date in any of its forms, or words in any case. */
export const says = (text: string, value: string | number): boolean => {
  const t = plain(text).replace(/(\d),(?=\d{3})/g, "$1"), standing = (v: string): boolean => new RegExp(`(?<![\\d.-])${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\d-]|\\.\\d)`).test(t);
  if (typeof value === "number") return standing(String(value));
  const dates = datesOf(value);
  return dates.length ? dates.some((d) => standing(plain(d))) : t.includes(plain(value));
};
/** The numbers a text holds, once the words that may hold numbers of their own, such as a name or a quote, are taken out. */
export const numbersIn = (text: string, without: readonly string[] = []): readonly number[] => {
  const left = without.filter((w) => w !== "").toSorted((a, b) => b.length - a.length).reduce((t, w) => t.replaceAll(plain(w), " "), plain(text).replace(/(\d),(?=\d{3})/g, "$1"));
  return [...left.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
};

const at = (v: unknown, path: string): unknown => path.split(".").reduce<unknown>((x, k) => typeof x === "object" && x !== null ? (x as Readonly<Record<string, unknown>>)[k] : undefined, v);
const isOne = (v: unknown): v is string | number => typeof v === "string" || typeof v === "number";

/** A record that may be cited, by the id a person and a worker know it by. */
export type Citable = ReadonlyMap<string, unknown>;
type Cites = { readonly claim: string; readonly citations?: readonly { readonly ref: string; readonly locator?: string }[] };
/**
 * What is wrong with what one reason cites, or null: it names no record, a record that is not there or no longer counts, a
 * field that record does not have, or a field whose value it does not say. Of a list it says every plain value, or the
 * words of one entry when the entries have fields of their own. A field that is one object is for the activity to check.
 */
export const citesWrongly = (r: Cites, known: Citable): string | null => {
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
