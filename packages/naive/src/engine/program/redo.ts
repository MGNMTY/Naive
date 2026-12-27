// What changed between two looks of a run at its records (docs/master/B15-programs/run-again.md, EE-583). `redo` in ./run.ts
// does again what rests on it, by the checked model docs/master/B15-programs/models/redo/Redo.tla.

/** What a run saw: for each place it reads, every record by its id, with the version it stood at. */
export type Sight = ReadonlyMap<string, ReadonlyMap<string, string>>;

/** The records that came, went or changed between two looks, each with its place. A place seen only once is no news. Pure. */
export const movedIn = (before: Sight, now: Sight): readonly { readonly place: string; readonly id: string }[] =>
  [...now].flatMap(([place, rs]) => {
    const had = before.get(place);
    return had === undefined ? [] : [...new Set([...had.keys(), ...rs.keys()])].filter((id) => had.get(id) !== rs.get(id)).map((id) => ({ place, id }));
  });
