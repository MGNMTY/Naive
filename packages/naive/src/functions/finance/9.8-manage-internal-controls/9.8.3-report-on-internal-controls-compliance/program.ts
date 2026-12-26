// finance 9.8.3 "Report on internal controls compliance". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// Code words every report, because an auditor, a regulator and a customer rely on it (./controls-reported.ts). Naive asks
// for each one to be sent, and a person decides whether it goes.

import { e9_8_3 } from "./element.ts";
import { auditorLetters, dutyReports, managementReport, serviceReports } from "./controls-reported.ts";
import { raise, update } from "../../asks-for-records.ts";
import { entry, said, settled } from "../../findings.ts";
import { activity, process } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";

export const program = process(e9_8_3, {
  title: "Report on internal controls compliance",
  // One try, because what is missing after a pass is another owner's to give.
  maxTries: 1,
  activities: {
    "9.8.3.1": activity({
      title: "Report to external auditors",
      entry: entry(auditorLetters, "the business has checked its own controls for the period an outside auditor looks at, and says how serious each weakness is"),
      exit: settled(auditorLetters, "a signed letter that says what the checks found is asked for, for each outside auditor"),
      tasks: {
        "9.8.3.1.N1": raise(auditorLetters, "Ask for the signed letter to each outside auditor"),
        "9.8.3.1.N2": update(auditorLetters, "Bring each letter nobody has signed up to date"),
      },
    }),
    "9.8.3.2": activity({
      title: "Report to regulators, share-/debt-holders, securities exchanges, etc.",
      entry: entry(dutyReports, "a duty to report on the controls is still to come, and the business has checked its own controls for that period"),
      exit: settled(dutyReports, "each report on the controls the business owes is asked for, by the date it is due"),
      tasks: {
        "9.8.3.2.N1": raise(dutyReports, "Ask for each report the business owes on its controls"),
        "9.8.3.2.N2": update(dutyReports, "Bring each report nobody has sent up to date"),
      },
    }),
    "9.8.3.3": activity({
      title: "Report to third parties",
      entry: entry(serviceReports, "somebody has examined the controls over a service that others rely on, and gave a conclusion for a period"),
      exit: settled(serviceReports, "the latest report on the controls over each service is asked for, for those who rely on it"),
      tasks: {
        "9.8.3.3.N1": raise(serviceReports, "Ask for the report on each service to be sent to those who rely on it"),
        "9.8.3.3.N2": update(serviceReports, "Bring each report nobody has sent up to date"),
      },
    }),
    "9.8.3.4": activity({
      title: "Report to internal management",
      entry: entry(managementReport, "the business has written its controls down"),
      exit: said(managementReport, "how the controls stand is said, for the managers and the board"),
      tasks: {},
    }),
  },
  // A schedule and no record trigger, which is a true cycle and no matter of order: this process and Strategy 1.1.4 each read the
  // requests the other writes, so each would start the other (check-programs, B15 AE-1). Daily: a report to a regulator has a last day.
  triggers: [{ kind: "schedule", every: "daily" }],
  requires: { meetings: [E9_1_1] },
});
