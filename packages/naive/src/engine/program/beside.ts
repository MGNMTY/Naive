// What a step that runs again makes of a record it made before (docs/master/B15-programs/run-again.md, RA-10 to RA-17;
// EE-597). It is the checked model docs/master/B15-programs/models/beside/Beside.tla. Both functions are pure: the keepers
// (./keeper.ts) say which versions there were, `write` in ./run.ts writes what comes out, and the door decides whether it
// waits, because a person stands behind the version in force. Whose draft is there, and what a no does, are in ./run.ts.

type Value = Readonly<Record<string, unknown>>;
/** One version of a record, and the task that wrote it: null when that was no task of a program. `waits` marks one that is still a draft. */
export type Version = { readonly task: string | null; readonly value: Value; readonly waits?: true };

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const fieldsOf = (...values: readonly Value[]): readonly string[] => [...new Set(values.flatMap((v) => Object.keys(v)))];
/** `on` with the named fields as `from` has them, or without them where it has none. */
const taking = (on: Value, fields: readonly string[], from: Value): Value =>
  Object.fromEntries(fieldsOf(on, from).flatMap((k) => { const v = (fields.includes(k) ? from : on)[k]; return v === undefined ? [] : [[k, v] as const]; }));

/** A task that makes a record, and the person's task that completes it with the fields it leaves (./ask-first.ts). */
export type Maker = { readonly task: string; readonly completes?: { readonly task: string; readonly leaves: readonly string[] } | undefined };

/**
 * What a task worked out for a record the last time, from the versions that went live, the oldest first, or null when it
 * never made one. A version it wrote holds words it had only kept, so only what it changed in one counts as its own.
 * Of a record a person completed, the first version is the task's work, without what they filled in.
 */
const workedOut = (versions: readonly Version[], { task, completes }: Maker): Value | null => {
  let out: Value | null = null, before: Value = {};
  for (const v of versions) {
    if (v.waits) continue;
    if (v.task === task) out = out === null ? v.value : taking(out, fieldsOf(v.value, before).filter((k) => !same(v.value[k], before[k])), v.value);
    else if (out === null && completes && v.task === completes.task) out = taking(v.value, completes.leaves, {});
    before = v.value;
  }
  return out;
};

/**
 * The new version of a record from what its task works out now: what is in force, with the fields the task works out
 * differently than the last time. `nothing-new` when none differs, and `not-its-own` when the task did not make the record.
 */
export const newVersion = (versions: readonly Version[], by: Maker, inForce: Value, now: Value): Value | "nothing-new" | "not-its-own" => {
  const last = workedOut(versions, by);
  if (last === null) return "not-its-own";
  const next = taking(inForce, fieldsOf(last, now).filter((k) => k !== "id" && !same(last[k], now[k])), now);
  return fieldsOf(next, inForce).every((k) => same(next[k], inForce[k])) ? "nothing-new" : next;
};
