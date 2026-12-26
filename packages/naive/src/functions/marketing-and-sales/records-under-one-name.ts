// The records kept about one thing, one after another, under one name. The first request or exchange about a thing carries
// its name alone, or its name and the day. A later one has its day at the end, and a question that comes back each month has
// its month there. What somebody has answered is never written over: the next one goes beside it. Everything here is pure.
import type { Request } from "../../records/types/request.record.ts";

const DAY = /^\d{4}-\d{2}-\d{2}$/, MONTH = /^\d{4}-\d{2}$/;
const ends = (id: string, name: string, at: RegExp): boolean => id.startsWith(`${name}-`) && at.test(id.slice(name.length + 1));
const inOrder = <T extends { readonly id: string }>(records: readonly T[]): readonly T[] => records.toSorted((a, b) => (a.id < b.id ? -1 : 1));

/** Whether an id is a name by itself, or the name with a day at its end. The name of another thing that begins the same is neither. */
export const isUnder = (id: string, name: string): boolean => id === name || ends(id, name, DAY);
/** The records under one name, first to last. */
export const under = <T extends { readonly id: string }>(records: readonly T[], name: string): readonly T[] => inOrder(records.filter((r) => isUnder(r.id, name)));
/** The records kept each month under one name, first to last. */
export const eachMonthUnder = <T extends { readonly id: string }>(records: readonly T[], name: string): readonly T[] => inOrder(records.filter((r) => ends(r.id, name, MONTH)));

/** Whether nobody has answered a request yet. A person who withdrew one has answered it. */
export const isWaiting = (r: Request): boolean => (r.status ?? "requested") === "requested";
/** The id of the next record under a name, or null when one was kept today already, so another waits for the next day. */
export const nextId = (kept: readonly { readonly id: string }[], name: string, today: string): string | null => {
  const id = kept.length ? `${name}-${today}` : name;
  return kept.some((r) => r.id === id) ? null : id;
};
