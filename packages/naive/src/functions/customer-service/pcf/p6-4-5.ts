// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E6_4, E6_4_4 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_1_4, E13_1_5, E13_4_4, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_3_2 } from "../../external-relationships/pcf/handles.ts";
import { E11_1_2, E11_3_1, E11_3_6, E11_4_1, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_1, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { RecallEffectivenessComputation } from "../../metamodel/owed-computations.ts";
import { RecallEffectiveness } from "../../metamodel/owed-records.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { OpenRecallPeriodPassed } from "../../metamodel/owed-triggers.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20115, name: "Monitor and audit recall effectiveness"
// APQC PCF 8.0, element 20115, definition: "Analyzing the effectiveness of product recalls."
export const e6_4_5: Element = {
  id: "6.4.5", level: 3, parent: E6_4,
  pcf_id: 20115,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: RecallEffectiveness, type: "computed", place: "inside", by: RecallEffectivenessComputation },
    { record: Recall, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Recall, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: OpenRecallPeriodPassed }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E6_4_4,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
