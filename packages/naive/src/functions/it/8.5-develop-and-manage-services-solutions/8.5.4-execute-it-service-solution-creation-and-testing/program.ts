// it 8.5.4 "Execute IT service/solution creation and testing". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_5_4 } from "./element.ts";
import { process } from "../../../../engine/program/program.ts";
import { asSpecified } from "../../as-specified.ts";
import { E8_1_1 } from "../../handles.ts";
import { makingAVersion } from "./parts.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_5_4, {
  title: "Execute IT service/solution creation and testing",
  behind: true,
  activities: {
    "8.5.4.1": asSpecified(...makingAVersion),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff, ChangeRequest],
});
