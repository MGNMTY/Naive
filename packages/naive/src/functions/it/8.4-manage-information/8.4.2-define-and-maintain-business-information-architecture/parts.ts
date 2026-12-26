// What 8.4.2's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { valuesAt } from "../../../../core/field-path.ts";
import type { Rec } from "../../../../engine/program/program.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import type { How } from "../../as-specified.ts";
import { E8_4_2_5 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { writing } from "./what-it-writes.ts";

/** What a field says, as words. Nothing where the record does not say. */
const says = (r: Rec, path: string): readonly string[] => valuesAt(r.value, path).filter((x): x is string => typeof x === "string" && x !== "");

/** The kinds of things that hold records. A device or a network is none of them. */
const STORES: readonly string[] = ["application", "data-store", "account"];
type Claim = { readonly by: Rec; readonly record: string; readonly attribute: string };
const claimsOf = (c: Rec): readonly Claim[] => valuesAt(c.value, "authoritative_for[]").flatMap((x) => { const [record, attribute] = ["record", "attribute"].map((k) => valuesAt(x, k)[0]); return typeof record === "string" ? [{ by: c, record, attribute: typeof attribute === "string" ? attribute : "*" }] : []; });
/** Where the map says a record is kept: the lines for that very field, or else those for the whole record. */
const homesOf = (maps: readonly Rec[], { record, attribute }: Claim): readonly string[] => {
  const lines = maps.flatMap((m) => valuesAt(m.value, "rules[]")).filter((l) => valuesAt(l, "record")[0] === record), on = (a: string): readonly unknown[] => lines.filter((l) => valuesAt(l, "attribute")[0] === a);
  const own = on(attribute), found = own.length ? own : on("*");
  const homes = found.length ? found.flatMap((l) => [...valuesAt(l, "system_of_record"), ...valuesAt(l, "survivorship.also_in[]")]) : maps.flatMap((m) => valuesAt(m.value, `records[${record}]`));
  return homes.filter((x): x is string => typeof x === "string");
};
/** The same day a year on. */
const yearAfter = (day: string): string => `${Number(day.slice(0, 4)) + 1}${day.slice(4, 10)}`;

export const recordMoves: readonly [Writing, How] = [specOf(writing, E8_4_2_5), {
  title: "Maintain and evolve enterprise data and information architecture",
  parts: {
    [ChangeRequest.id]: {
      named: ["one-home-for-"],
      prompt: "The id names one kind of record that is kept twice, is kept where the map does not say, or sits in a tool that is failing, closed or near its end. Draft the change that gives it one good home. Say so where no map confirmed its home, or where the stores beneath a tool were never listed. Quote a rule that is not about data only when it plainly fits, and do not name the day.",
      items: (read, f) => {
        const connections = read(Connection), maps = read(KnowledgeSources), claims = connections.flatMap(claimsOf);
        const stores = read(ConfigurationItem).filter((i) => !says(i, "status").includes("retired") && says(i, "kind").some((k) => STORES.includes(k)));
        const principles = read(ArchitecturePrinciple).filter((p) => !says(p, "status").some((s) => s === "proposed" || s === "retired"));
        const is = (c: Rec, state: string): boolean => says(c, "status").includes(state);
        const nearItsEnd = (c: Rec): boolean => stores.some((i) => says(i, "connection").includes(c.id) && says(i, "support_ends").some((d) => d.slice(0, 10) <= yearAfter(f.today)));
        // A tool is on the map by the source it feeds. One that names none has a home for its records that no map confirms.
        const backed = (x: Claim): boolean => homesOf(maps, x).some((h) => says(x.by, "source").includes(h));
        const callsForMove = (x: Claim): boolean => is(x.by, "revoked")
          // What a closed tool held needs a home at once, unless the map already gives it another.
          ? backed(x) || !homesOf(maps, x).length
          : !backed(x) || nearItsEnd(x.by) || (is(x.by, "failing") && says(x.by, "failure.stale[]").includes(x.record));
        return [...new Set(claims.filter(callsForMove).map((x) => x.record))].map((record) => {
          const holders = connections.filter((c) => claims.some((x) => x.by === c && x.record === record));
          const beneath = stores.filter((i) => { const to = says(i, "connection"); return !to.length || holders.some((c) => to.includes(c.id)); });
          return { about: `one-home-for-${record}`, from: [[Connection, holders], [KnowledgeSources, maps], [ConfigurationItem, beneath], [ArchitecturePrinciple, principles]] };
        });
      },
      question: "On which day may this move begin? Pick a day that leaves time for the moves that come before it.",
    },
  },
}];
