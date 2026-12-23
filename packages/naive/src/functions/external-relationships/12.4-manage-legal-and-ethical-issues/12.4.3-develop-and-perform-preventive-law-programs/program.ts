// external-relationships 12.4.3 "Develop and perform preventive law programs". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_4_3 } from "./element.ts";
import { checkThePublicClaimsRule } from "./has-public-words.ts";
import { process } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e12_4_3, {
  title: "Develop and perform preventive law programs",
  activities: {},
  unplaced: [checkThePublicClaimsRule],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, Handoff],
});
