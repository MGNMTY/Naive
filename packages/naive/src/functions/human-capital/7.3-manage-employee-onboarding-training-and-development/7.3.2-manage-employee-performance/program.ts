// human-capital 7.3.2 "Manage employee performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_3_2 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { E7_1_1, E7_3_2_4 } from "../../handles.ts";
import { asksTheFounder } from "../../asks.ts";
import { helps, needs } from "../../writes-one-record.ts";

export const program = process(e7_3_2, {
  title: "Manage employee performance",
  activities: {
    "7.3.2.1": activity({
      title: "Define employee performance objectives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.2.2": activity({
      title: "Review employee performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.2.3": activity({
      title: "Document employee performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "7.3.2.4": asksTheFounder(E7_3_2_4, {
      title: "Monitor and update performance program", id: "people-reviews", question: "What should change in the way work is reviewed here?",
      from: [needs(People), needs(Meeting, { says: "a talk that was held", good: (m) => m.status === "closed" }), helps(OrgUnit, { says: "a unit in force", good: (u) => u.status === "active" })],
      told: "Draft the choices for how work is reviewed here. Start from what came out of the talks that were held, as their outcomes say it, and use only the talks about people and their work. Each option changes one thing about the reviews, such as how often they are held, who takes part or what is talked about, and says which outcome it answers and which roles or units it would touch. One option is to change nothing. Judge no person. Say what came out of the talks and never who said it, not by name and not by role, because one person may be the only one in a role. Leave out anything private that somebody said about themselves.",
    }),
  },
  triggers: [{ kind: "request" }, changed(People, ["people"]), changed(Meeting, ["outcome", "status"]), changed(OrgUnit, ["name", "status"])],
  requires: { meetings: [E7_1_1] },
});
