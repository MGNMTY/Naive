// it 8.3.8 "Manage IT user identity and authorization". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_3_8 } from "../../pcf/p8-3-8.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e8_3_8, {
  title: "Manage IT user identity and authorization",
  activities: {
    "8.3.8.1": activity({
      title: "Support integration of identity and authorization policies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.8.2": activity({
      title: "Manage IT user directory",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.8.3": activity({
      title: "Manage IT user authorization",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.8.4": activity({
      title: "Manage IT user authentication mechanisms",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "8.3.8.4.1": task.hole("Implement multi-factor authentication (MFA)", "not written yet"),
        "8.3.8.4.2": task.hole("Implement identity federation and single sign-on (SSO)", "not written yet"),
      },
    }),
    "8.3.8.5": activity({
      title: "Audit IT user identity and authorization systems",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.8.6": activity({
      title: "Respond to IT information security and network breaches",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.8.7": activity({
      title: "Conduct penetration testing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.3.8.8": activity({
      title: "Audit integration of user identity and authorization systems",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "schedule", every: "quarterly" }, { kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Connection],
});
