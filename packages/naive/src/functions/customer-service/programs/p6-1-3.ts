// customer-service 6.1.3 "Define and manage customer service channel strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_1_3 } from "../pcf/p6-1-3.ts";
import { CODE_STEPS } from "../../../engine/element-code/customer-service.ts";
import { codeStep } from "../../../engine/element-code/index.ts";
import { process } from "../../../engine/program/program.ts";
import { E6_1_1 } from "../pcf/handles.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";

export const program = process(e6_1_3, {
  title: "Define and manage customer service channel strategy",
  activities: {},
  unplaced: [codeStep(CODE_STEPS, "customer-service/6-1-3-define-and-manage-customer-service-channel", "cost-each-channel", "body")],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E6_1_1] },
  writes: [DecisionRecord, SupportPolicy],
});
