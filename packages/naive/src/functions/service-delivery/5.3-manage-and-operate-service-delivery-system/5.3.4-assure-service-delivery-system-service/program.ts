// service-delivery 5.3.4 "Assure service delivery system service". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e5_3_4 } from "./element.ts";
import { tellTheClientRule } from "./behind-on-a-promise.ts";
import { process } from "../../../../engine/program/program.ts";
import { E5_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

export const program = process(e5_3_4, {
  title: "Assure service delivery system service",
  activities: {},
  unplaced: [tellTheClientRule],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E5_1_1] },
  writes: [DecisionRecord, Handoff, ServiceOffer],
});
