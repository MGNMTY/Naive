// Which records of a process rest on an older version of something that was read for them (docs/master/B15-programs/
// run-lifecycle.md 8.2, rule 2): worked out each time from what the writes named and what stands now, and never stored. It
// only shows. Whether a record is worked out again is the program's own to say.

import type { Rested } from "./keeper.ts";
import { type Behind, placesOf, type Program, type Rec } from "./program.ts";
import { versionOf } from "../../store/records.ts";

/** One place and id as a key. No place or id holds a line break. */
const key = (...parts: readonly string[]): string => parts.join("\n");

/**
 * The records of `p` that rest on an older input, by what its tasks wrote (`rested`, the oldest first) and the records that
 * stand. An input counts when the activity that wrote names its type among what it reads, so a person's yes to one record is
 * not taken for a reading of its neighbours. When an activity read one input more than once for one record, the last time
 * counts, so a record that was brought up to date is no longer shown. What a person was shown is kept apart from what the
 * activity's other tasks read, so neither hides that the other rests on something older. Pure.
 */
export const behindOf = (p: Program, rested: readonly Rested[], records: ReadonlyMap<string, readonly Rec[]>): readonly Behind[] => {
  const live = new Map([...records].flatMap(([place, rs]) => rs.filter((r) => r.held === undefined).map((r) => [key(place, r.id), r] as const)));
  const elementOf = new Map(Object.entries(p.activities).flatMap(([id, a]) => Object.keys(a.tasks).map((task) => [task, id] as const)));
  const people = new Set(Object.values(p.activities).flatMap((a) => Object.entries(a.tasks).flatMap(([id, t]) => (t.kind === "person" ? [id] : []))));
  const readsOf = new Map(Object.entries(p.activities).map(([id, a]) => [id, new Set(Object.values(a.tasks).flatMap((t) => ("reads" in t ? t.reads : placesOf(t))))] as const));
  const writer = new Map(rested.flatMap((r) => (r.stands ? [[key(r.place, r.id), elementOf.get(r.task)] as const] : [])));
  const last = new Map<string, { readonly of: Omit<Behind, "read" | "now">; readonly work?: string; readonly person?: string }>();
  for (const { place, id, task, on } of rested) {
    const element = elementOf.get(task);
    if (element === undefined || !live.has(key(place, id))) continue;
    for (const { place: record, id: input, read } of on) {
      if (!readsOf.get(element)!.has(record) || (record === place && input === id)) continue;
      const k = key(place, id, element, record, input);
      last.set(k, { ...last.get(k), of: { place, id, element, record, input }, [people.has(task) ? "person" : "work"]: read });
    }
  }
  return [...last.values()].flatMap(({ of, work, person }): readonly Behind[] => {
    const at = key(of.record, of.input), stands = live.get(at), now = stands ? versionOf(stands.value) : null, by = now === null ? undefined : writer.get(at);
    const old = [work, person].find((read) => read !== undefined && read !== now);
    return old === undefined ? [] : [{ ...of, read: old, now, ...(by === undefined ? {} : { by }), ...(work !== undefined && work === now ? { redone: true as const } : {}) }];
  });
};
