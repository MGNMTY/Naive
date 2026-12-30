// Small readings of the records that more than one end-of-life activity makes: what a text names, which duties are on
// record, and what amounts come to. Pure.
import type { Facts } from "../../../engine/program/program.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { live, row, type Value } from "../ask-and-decide.ts";

const literal = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whether a text holds a name or a reference whole, so that permit 42 is not found in permit 421. */
export const holds = (text: unknown, name: unknown): boolean =>
  typeof text === "string" && typeof name === "string" && name.trim() !== "" && new RegExp(`(?<![\\p{L}\\p{N}/-])${literal(name.trim())}(?![\\p{L}\\p{N}-])`, "iu").test(text);
/** Whether a text names this thing, and not another one whose longer name holds its name. */
export const isNamedIn = (text: unknown, name: unknown, all: readonly unknown[]): boolean =>
  holds(text, name) && !all.some((other) => String(other).length > String(name).length && holds(other, name) && holds(text, other));

/** Kinds of duty that never say how a place or a material is kept. */
const ELSEWHERE: readonly unknown[] = ["tax", "election", "privacy-request"];
/** The duties on record that could say how a place or a material is kept. */
export const dutiesOnRecord = (f: Facts): readonly Value[] => live(f, Obligation, "not-applicable").filter((o) => !ELSEWHERE.includes(o["kind"]));
/** The rules they cite, each once. */
export const rulesCited = (duties: readonly Value[]): readonly string[] => [...new Set(duties.map((o) => String(o["basis"])))];
/** What the duties on record cite, as one sentence that says the new one is another. */
export const others = (rules: readonly string[], none: string): string =>
  !rules.length ? none : rules.length === 1 ? `The duty on record cites ${rules[0]}, which is another one` : `The duties on record cite ${row(rules)}, which are other ones`;

export type Amount = { readonly amount: number; readonly unit: string };
/** What amounts come to, one figure for each unit or currency, since two of them are never added together. */
export const totals = (xs: readonly Amount[]): readonly string[] => {
  const sums = new Map<string, number>();
  for (const x of xs) sums.set(x.unit, (sums.get(x.unit) ?? 0) + x.amount);
  return [...sums].map(([unit, n]) => `${Math.round(n * 1e6) / 1e6} ${unit}`);
};
