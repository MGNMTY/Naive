// it 8.3.5 "Develop and manage IT security, privacy, and data protection". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_5 } from "./element.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { applicationSecurity } from "./parts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

export const program = process(e8_3_5, {
  title: "Develop and manage IT security, privacy, and data protection",
  behind: true,
  activities: {
    "8.3.5.1": activity({
      title: "Assess IT regulatory and confidentiality requirements and policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.5.2": activity({
      title: "Create IT security, privacy, and data protection risk governance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.5.3": activity({
      title: "Define IT data security and privacy policies, standards, and procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    // Its specification calls for the stores, devices and accounts whose data a stranger may not see. Its acceptance test puts
    // a public application in place of the one it changed, so an activity that keeps the rule can't pass yet.
    "8.3.5.4": activity({
      title: "Review and monitor physical and logical IT data security measures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.5.5": asSpecified(...applicationSecurity),
    "8.3.5.6": activity({
      title: "Review and monitor IT physical environment security controls",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.5.7": activity({
      title: "Monitor/analyze network intrusion detection data and resolve threats",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Request, Connection],
});
