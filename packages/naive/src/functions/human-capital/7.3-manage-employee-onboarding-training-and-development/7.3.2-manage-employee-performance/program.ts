// human-capital 7.3.2 "Manage employee performance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_3_2 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { E7_3_2_4 } from "../../handles.ts";
import { asksTheFounder } from "../../asks.ts";
import { helps, needs, seatsOf } from "../../writes-one-record.ts";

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
      from: [needs(People, { shows: seatsOf }), needs(Meeting, { says: "a talk that was held", good: (m) => m.status === "closed", shows: (m) => ({ closed_at: m.closed_at }) }), helps(OrgUnit, { says: "a unit in force", good: (u) => u.status === "active", shows: (u) => ({ name: u.name, classification: u.classification, purpose: u.purpose }) })],
      told: "Draft the choices for how work is reviewed here. You are shown how many people work here and in which roles, which units there are, and when talks were held, and never what was said in one, because that is for the people who were there. Each option changes one thing about the reviews, such as how often they are held, who takes part or what is talked about, and says which of these facts it rests on and which units it would touch. One option is to change nothing. Judge no person, name nobody, and do not guess what came out of a talk.",
    }),
  },
  behind: true,
  triggers: [{ kind: "request" }, changed(People, ["people"]), changed(Meeting, ["closed_at", "status"]), changed(OrgUnit, ["name", "status"])],
});
