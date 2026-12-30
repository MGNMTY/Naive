// capabilities 13.4.2 "Design the change". packages/naive/importers/generate-programs.ts wrote its skeleton from the element
// tree (B15, EE-340); what its activities do is written here by pull request.
//
// Each activity stands with its guard, check, tasks and prompts in a file of its own, named by its id. What they share is
// in ./change.ts, and what each must do is in ./writes.ts. 13.4.2.7 is not written yet.

import { e13_4_2 } from "./element.ts";
import { activity, changed, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { connections } from "./13.4.2.1.ts";
import { plan } from "./13.4.2.2.ts";
import { training } from "./13.4.2.3.ts";
import { communication } from "./13.4.2.4.ts";
import { champions } from "./13.4.2.5.ts";
import { rewards } from "./13.4.2.6.ts";
import { newRoles } from "./13.4.2.8.ts";
import { spending } from "./13.4.2.9.ts";

export const program = process(e13_4_2, {
  title: "Design the change",
  activities: {
    "13.4.2.1": connections,
    "13.4.2.2": plan,
    "13.4.2.3": training,
    "13.4.2.4": communication,
    "13.4.2.5": champions,
    "13.4.2.6": rewards,
    "13.4.2.7": activity({
      title: "Establish change adoption measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "13.4.2.8": newRoles,
    "13.4.2.9": spending,
  },
  triggers: [
    { kind: "request" },
    // Of what the activities rest on, only fields that no task of this process changes, so it never starts itself.
    changed(Project, ["purpose", "deliverables", "starts", "ends"]),
    changed(ProjectStakeholderRegister, ["role", "influence"]),
    changed(StrategicInitiative, ["serves", "starts", "ends"]),
    changed(Process, ["steps"]),
    changed(TeamPlan, ["roles"]),
  ],
});
