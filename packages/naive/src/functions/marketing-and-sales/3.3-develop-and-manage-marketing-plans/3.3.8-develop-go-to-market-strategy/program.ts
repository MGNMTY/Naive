// marketing-and-sales 3.3.8 "Develop go-to-market strategy". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_8 } from "../../pcf/p3-3-8.ts";
import { process } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ValidationGoToMarket } from "../../../../records/types/validation-go-to-market.record.ts";

export const program = process(e3_3_8, {
  title: "Develop go-to-market strategy",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [DecisionRecord, ValidationGoToMarket],
});
