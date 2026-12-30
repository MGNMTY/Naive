// capabilities 13.4.3 "Implement change". packages/naive/importers/generate-programs.ts wrote its skeleton from the
// element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// Each activity does what ./writes.ts says of it and has a file of its own, named after it, with its prompts.

import { e13_4_3 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { commitment } from "./13.4.3.1.ts";
import { reengineer } from "./13.4.3.2.ts";
import { transition } from "./13.4.3.3.ts";
import { monitor } from "./13.4.3.4.ts";
import { report } from "./13.4.3.5.ts";

export const program = process(e13_4_3, {
  title: "Implement change",
  activities: { "13.4.3.1": commitment, "13.4.3.2": reengineer, "13.4.3.3": transition, "13.4.3.4": monitor, "13.4.3.5": report },
  // Somebody with more say is talked to again, a new result means new steps, and a corrected count means a new look at the result.
  triggers: [{ kind: "request" }, changed(ProjectStakeholderRegister, ["influence"]), changed(Project, ["deliverables"]), changed(MetricReading, ["value", "count"])],
});
