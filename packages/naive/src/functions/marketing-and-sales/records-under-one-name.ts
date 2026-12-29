// The records kept about one thing, one after another, under one name. The first exchange about a thing carries
// its name alone, or its name and the day. A later one has its day at the end, and a question that comes back each month has
// its month there. What somebody has answered is never written over: the next one goes beside it. Everything here is pure.

const DAY = /^\d{4}-\d{2}-\d{2}$/, MONTH = /^\d{4}-\d{2}$/;
const ends = (id: string, name: string, at: RegExp): boolean => id.startsWith(`${name}-`) && at.test(id.slice(name.length + 1));
const inOrder = <T extends { readonly id: string }>(records: readonly T[]): readonly T[] => records.toSorted((a, b) => (a.id < b.id ? -1 : 1));

/** Whether an id is a name by itself, or the name with a day at its end. The name of another thing that begins the same is neither. */
const isUnder = (id: string, name: string): boolean => id === name || ends(id, name, DAY);
/** The records under one name, first to last. */
export const under = <T extends { readonly id: string }>(records: readonly T[], name: string): readonly T[] => inOrder(records.filter((r) => isUnder(r.id, name)));
/** The records kept each month under one name, first to last. */
export const eachMonthUnder = <T extends { readonly id: string }>(records: readonly T[], name: string): readonly T[] => inOrder(records.filter((r) => ends(r.id, name, MONTH)));
