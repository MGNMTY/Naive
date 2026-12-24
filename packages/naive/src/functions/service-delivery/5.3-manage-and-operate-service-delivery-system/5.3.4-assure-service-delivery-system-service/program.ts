// service-delivery 5.3.4 "Assure service delivery system service". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_3_4 } from "../../pcf/p5-3-4.ts";
import { CODE_STEPS } from "../../../../engine/element-code/service-delivery.ts";
import { codeStep } from "../../../../engine/program/code.ts";
import { process } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

export const program = process(e5_3_4, {
  title: "Assure service delivery system service",
  activities: {},
  unplaced: [codeStep(CODE_STEPS, "service-delivery/5-3-4-assure-service-delivery-system-service", "tell-the-client", "test")],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceOffer],
});
