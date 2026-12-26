// service-delivery 5.3.3 "Operate service delivery system". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// It runs once for each service run, so one nobody answers for holds up no other. N1 makes the service runs, so it is the
// intake and runs for the whole business. APQC names no activity under this process, so its activities are numbered N1 and N2.

import { e5_3_3 } from "./element.ts";
import { changed, process } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ServiceRun } from "../../../../records/types/service-run.record.ts";
import { planRuns } from "./plan-runs.ts";
import { recordRuns } from "./record-runs.ts";

export const program = process(e5_3_3, {
  title: "Operate service delivery system",
  subject: ServiceRun,
  // Nothing here is drafted, so a second try would only put the same question again.
  maxTries: 1,
  activities: {
    "5.3.3.N1": planRuns,
    "5.3.3.N2": recordRuns,
  },
  // Daily, because no record changes on the day a run falls due.
  // A person's answer on when each run starts is a decision, and it makes the runs at once.
  triggers: [{ kind: "request" }, changed(DecisionRecord, ["answer"]), { kind: "schedule", every: "daily" }],
});
