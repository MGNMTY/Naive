// What 8.2.6's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { sha256 } from "../../../../core/line-hash.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import type { How, Item } from "../../as-specified.ts";
import { E8_2_6_3 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { all, fileOf, has, ofIt, standing, wordsAt } from "../picks.ts";
import { writing } from "./what-it-writes.ts";

/** Whether a day falls in the year of the run. */
const thisYear = (day: string | undefined, f: Facts): boolean => day !== undefined && day.slice(0, 4) === f.today.slice(0, 4);
/** Whether a project ran this year. One that says no days is told of as well. */
const ranThisYear = (p: Rec, f: Facts): boolean => {
  const starts = wordsAt(p, "starts")[0], ends = wordsAt(p, "ends")[0], year = f.today.slice(0, 4);
  return (starts === undefined || starts.slice(0, 4) <= year) && (ends === undefined || ends.slice(0, 4) >= year || standing([p]).length > 0);
};
const fingerprint = (r: Rec): string => sha256(`${JSON.stringify(r.value, null, 2)}\n`);

export const statement: readonly [Writing, How] = [specOf(writing, E8_2_6_3), {
  title: "Communicate business technology value contribution",
  parts: {
    [Artifact.id]: {
      prompt: "Put on record one copy of the yearly statement of what technology did for the business. It speaks of every goal, project and figure in the inputs, those that did not pay off included.",
      items: (read, f) => {
        const year = f.today.slice(0, 4), first = `what-technology-did-in-${year}`;
        const told: Item["from"] = [[Goal, read(Goal)], [Project, ofIt(read(Project)).filter((p) => ranThisYear(p, f))], [MetricReading, read(MetricReading).filter((r) => has(r, "source") && thisYear(wordsAt(r, "as_of")[0], f))]];
        const copy = (id: string, more: Readonly<Record<string, unknown>> = {}): Item => ({ about: id, from: told, settled: { kind: "document", title: `What technology did for the business in ${year}`, function: "it", url: fileOf(Artifact, id), built_from: told.flatMap(([, rs]) => rs.map((r) => ({ record: r.id, sha256: fingerprint(r) }))), ...more } });
        // The person names the readers on the first copy, which is for the first of them. Each of the others gets one in its own words.
        const readers = all(f, Artifact).filter((a) => a.id === first).flatMap((a) => wordsAt(a, "audience")).slice(1);
        return [copy(first), ...readers.map((who) => copy(`${first}-for-${who}`, { audience: [who] }))];
      },
      question: "Who is this copy for, and may it go out? If more than one kind of reader gets the statement, name them all. This copy is for the first, and each of the others gets one of its own.",
    },
  },
}];
