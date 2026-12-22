// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E6_5 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_4_2, E13_4_4, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E7_3_4 } from "../../human-capital/pcf/handles.ts";
import { E8_7_2, E8_7_5 } from "../../it/pcf/handles.ts";
import { E11_3_1, E11_3_6 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_8 } from "../../strategy/pcf/handles.ts";
import { E4_1_8 } from "../../supply-chain/pcf/handles.ts";
import { DEFINITION_CUE, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { RecallPerformanceComputation } from "../../metamodel/owed-computations.ts";
import { RecallEffectiveness, RecallPerformance } from "../../metamodel/owed-records.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { RecallClosed } from "../../metamodel/owed-triggers.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20121, name: "Evaluate recall performance"
// APQC PCF 8.0, element 20121, definition: "Reviewing customer service feedback to identify areas in which improvements can be made. Engage with management to discuss issues."
export const e6_5_5: Element = {
  id: "6.5.5", level: 3, parent: E6_5,
  pcf_id: 20121,
  verb: { generic: hole("not derived yet"), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RecallPerformance, type: "computed", place: "inside", by: RecallPerformanceComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Recall, place: "inside" },
    { record: RecallEffectiveness, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: RecallClosed }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify areas in which improvements can be made", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_4_2,"kind":"input"},{"to":E4_1_8,"kind":"input"},{"to":E7_3_4,"kind":"input"},{"to":E8_7_5,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_7_2,"kind":"input"},{"to":E13_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
