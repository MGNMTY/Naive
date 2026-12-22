// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6_4_5, E6_5, E6_5_5 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_4_2, E13_4_4, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E7_3_4 } from "../../human-capital/pcf/handles.ts";
import { E8_7_2, E8_7_5 } from "../../it/pcf/handles.ts";
import { E11_3_1, E11_3_6 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_8 } from "../../strategy/pcf/handles.ts";
import { E4_1_8 } from "../../supply-chain/pcf/handles.ts";
import { DEFINITION_CUE, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RecallEffectivenessComputation = owed("recall-effectiveness", "computation", "a computation with no module yet");
const RecallPerformanceComputation = owed("recall-performance", "computation", "a computation with no module yet");
const RecallEffectiveness = owed("recall-effectiveness", "record-type", "a derived record type with no module yet");
const RecallPerformance = owed("recall-performance", "record-type", "a derived record type with no module yet");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const RecallClosed = owed("recall-closed", "trigger", "an event with no module yet", "a recall closes");

// APQC PCF 8.0, element 20121, name: "Evaluate recall performance"
// APQC PCF 8.0, element 20121, definition: "Reviewing customer service feedback to identify areas in which improvements can be made. Engage with management to discuss issues."
// Ours, printed from the slots below, name: "Evaluate the performance of a recall that has ended"
// Ours, printed from the slots below, definition: "Evaluate the performance of a recall that has ended, so that where a recall that has ended falls short is seen while there is still time to act. What was expected is stated by the recall record. What happened is stated by the recall record and recall effectiveness, which process 6.4.5 computes. How far apart the two are is recall performance, which process 6.5.5 computes. Why they differ is stated by nothing, because no record gives the reason some units never came back. What is done about it is stated by nothing, because no record says how the lessons of one recall reach the next. It starts when a recall closes. It reads the recall, recall effectiveness and support case records. The customer service agent performs it. It computes recall performance."
export const e6_5_5: Element = {
  id: "6.5.5", level: 3, parent: E6_5,
  pcf_id: 20121,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Recall, words: "a recall that has ended" }, {
    expected: proposed({ record: Recall }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Recall }, { computed: RecallEffectivenessComputation, from: E6_4_5 }], TEMPLATE_DRAFT),
    gap: proposed({ computed: RecallPerformanceComputation, from: E6_5_5 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record gives the reason some units never came back" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says how the lessons of one recall reach the next" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify areas in which improvements can be made", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_4_2,"kind":"input"},{"to":E4_1_8,"kind":"input"},{"to":E7_3_4,"kind":"input"},{"to":E8_7_5,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_7_2,"kind":"input"},{"to":E13_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
