// capabilities 13.9.3 "Monitor and manage EHS program". packages/naive/importers/generate-programs.ts wrote its skeleton from the
// element tree (B15, EE-340); its guards, checks, tasks and prompts are written by pull request.
//
// Five of its activities do what ./writes.ts says of them, each in its own file beside this one. 13.9.3.2 is not written yet.

import { e13_9_3 } from "./element.ts";
import { activity, changed, process, reaches, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { weighsTheCost } from "./13.9.3.1.ts";
import { plansForEmergencies } from "./13.9.3.3.ts";
import { makesLessWaste } from "./13.9.3.4.ts";
import { teachesSafeWork } from "./13.9.3.5.ts";
import { keepsTheAnswer } from "./13.9.3.6.ts";

export const program = process(e13_9_3, {
  title: "Monitor and manage EHS program",
  activities: {
    "13.9.3.1": weighsTheCost,
    "13.9.3.2": activity({
      title: "Measure and report EHS performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.9.3.3": plansForEmergencies,
    "13.9.3.4": makesLessWaste,
    "13.9.3.5": teachesSafeWork,
    "13.9.3.6": keepsTheAnswer,
  },
  triggers: [
    { kind: "request" }, changed(Project, ["cost_to_date", "budget"]), reaches(HazardousSubstance, "active", {}), changed(HazardousSubstance, ["protection"]),
    changed(People, ["people"]), reaches(Lease, "active", {}), changed(Obligation, ["title", "basis"]),
  ],
});
