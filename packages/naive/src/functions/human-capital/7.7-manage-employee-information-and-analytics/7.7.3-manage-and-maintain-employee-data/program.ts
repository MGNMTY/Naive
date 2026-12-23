// human-capital 7.7.3 "Manage and maintain employee data". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e7_7_3 } from "../../pcf/p7-7-3.ts";
import { process } from "../../../../engine/program/program.ts";
import { E7_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Founder } from "../../../../records/types/founder.record.ts";
import { People } from "../../../../records/types/people.record.ts";

export const program = process(e7_7_3, {
  title: "Manage and maintain employee data",
  activities: {},
  triggers: [{ kind: "request" }],
  requires: { meetings: [E7_1_1] },
  writes: [DecisionRecord, People, Founder],
});
