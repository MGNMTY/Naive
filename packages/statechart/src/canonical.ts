// One text for one value, whatever order its keys were written in, so two hashes of the same value agree. Pure.

const sorted = (x: unknown): unknown => Array.isArray(x) ? x.map(sorted)
  : x !== null && typeof x === "object" ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, sorted(v)])) : x;
export const canonical = (x: unknown): string => JSON.stringify(sorted(x));
