// What 8.2.3's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import { valuesAt } from "../../../../core/field-path.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import type { Rec } from "../../../../engine/program/program.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_2_3_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { has, linesOf, restingOn, wordsAt } from "../picks.ts";
import { writing } from "./what-it-writes.ts";

/** The changes suggested under somebody's name. A way to answer that names nobody was there before and is not one. */
const suggested = (d: Rec): readonly Rec[] => linesOf(d, "candidates").filter((c) => has(c, "label") && has(c, "proposed_by.id"));
const rules = (read: Read): Item["from"][number] => [ArchitecturePrinciple, read(ArchitecturePrinciple)];

export const adviceOnProjects: readonly [Writing, How] = [specOf(writing, E8_2_3_4), {
  title: "Provide input to definition and prioritization of IT projects",
  parts: {
    [DecisionRecord.id]: {
      prompt: "A person still has to decide whether and how a project starts. For each building rule, say whether the project keeps it. Suggest what should change before it starts, such as using a system the business already runs. The question may hold reasons already. Give those of other people back first, in the same order and word for word, and put yours after them. Do not answer the question for them.",
      items: (read) => {
        const projects = read(Project);
        return read(DecisionRecord).flatMap((d): readonly Item[] => {
          // A question about something else gets no advice. One that names its project is about that one, and one that names none is held against every project put forward.
          const kinds = valuesAt(d.value, "decides.record"), files = valuesAt(d.value, "decides.path").map(String);
          if (kinds.length && !kinds.includes(Project.id)) return [];
          const about = files.length ? projects.filter((p) => files.some((x) => x.split("/").at(-1)?.split(".")[0] === p.id)) : projects;
          return about.length ? [{ about: d.id, from: [[DecisionRecord, [d]], [Project, about], rules(read), [ConfigurationItem, read(ConfigurationItem)]] }] : [];
        });
      },
      // A reason has no id, so one that stands is told from a new one by its place alone. Somebody else's stays where it is.
      refuse: (draft, item) => {
        const seen = new Set(item.from.flatMap(([, rs]) => rs.map((r) => r.id))), given = linesOf({ id: "draft", value: draft }, "reasons");
        const lost = restingOn(item, DecisionRecord).flatMap((d) => linesOf(d, "reasons")).findIndex((x, n) => !wordsAt(x, "citations[].ref").some((ref) => seen.has(ref)) && given[n]?.value["claim"] !== x.value["claim"]);
        return lost < 0 ? null : `reason ${lost + 1} is somebody else's and has to stay first, in its place and word for word`;
      },
      // The question may hold reasons and ways that somebody else gave. This work is done once each building rule has its own
      // sentence, or the records it looked at have one where there is no rule, and a change is suggested under somebody's name.
      written: (d, item) => {
        const cited = new Set(wordsAt(d, "reasons[].citations[].ref")), rules = restingOn(item, ArchitecturePrinciple), seen = item.from.flatMap(([, rs]) => rs);
        return (rules.length ? rules.every((r) => cited.has(r.id)) : seen.some((r) => cited.has(r.id))) && suggested(d).length > 0;
      },
      said: (d) => suggested(d).every((c) => has(c, "why")),
      question: "What goes wrong if the project starts as it stands? Say it for each change that is suggested.",
    },
  },
}];
