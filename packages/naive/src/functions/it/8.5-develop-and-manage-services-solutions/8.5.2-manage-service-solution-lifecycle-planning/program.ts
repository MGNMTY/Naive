// it 8.5.2 "Manage service/solution lifecycle planning". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_5_2 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { approaches, howLongSystemsStay, whatServicesAreMadeOf } from "./parts.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Service } from "../../../../records/types/service.record.ts";

export const program = process(e8_5_2, {
  title: "Manage service/solution lifecycle planning",
  behind: true,
  activities: {
    "8.5.2.1": activity({
      title: "Monitor and track emerging technology capabilities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.5.2.2": asSpecified(...whatServicesAreMadeOf),
    "8.5.2.3": asSpecified(...approaches),
    "8.5.2.4": asSpecified(...howLongSystemsStay),
    "8.5.2.5": activity({
      title: "Develop IT service/solution \"sunset\" plans",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection, Handoff, Service, Project, ConfigurationItem],
});
