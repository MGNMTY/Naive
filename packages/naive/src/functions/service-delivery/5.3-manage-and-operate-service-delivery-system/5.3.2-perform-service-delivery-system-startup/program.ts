// service-delivery 5.3.2 "Perform service delivery system startup". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_3_2 } from "../../pcf/p5-3-2.ts";
import { process } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

export const program = process(e5_3_2, {
  title: "Perform service delivery system startup",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceEngagement, ServiceOffer],
});
