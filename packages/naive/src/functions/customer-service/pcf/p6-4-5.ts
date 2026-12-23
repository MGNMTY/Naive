// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6_4, E6_4_4, E6_4_5 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_1_4, E13_1_5, E13_4_4, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_3_2 } from "../../external-relationships/pcf/handles.ts";
import { E11_1_2, E11_3_1, E11_3_6, E11_4_1, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_1, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RecallEffectivenessComputation = owed("recall-effectiveness", "computation", "a computation with no module yet");
const EndRecallDecision = owed("end-recall", "decision", "a decision kind with no module yet", "end recall");
const StartRecallDecision = owed("start-recall", "decision", "a decision kind with no module yet", "start recall");
const RecallEffectiveness = owed("recall-effectiveness", "record-type", "a derived record type with no module yet");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const OpenRecallPeriodPassed = owed("open-recall-period-passed", "trigger", "a schedule with no module yet", "a period passes while a recall is open");

// APQC PCF 8.0, element 20115, name: "Monitor and audit recall effectiveness"
// APQC PCF 8.0, element 20115, definition: "Analyzing the effectiveness of product recalls."
// Ours, printed from the slots below, name: "Check the performance of a recall under way"
// Ours, printed from the slots below, definition: "Check the performance of a recall under way, so that where a recall under way falls short is seen while there is still time to act. What was expected is stated by the recall record and the start recall decision. What happened is stated by the recall record and the return authorisation record. How far apart the two are is recall effectiveness, which process 6.4.5 computes. Why they differ is stated by nothing, because the recall counts what came back and gives no reason for what did not. What is done about it is stated by the end recall decision. It starts when a period passes while a recall is open. It reads the recall, support case and return authorisation records. The customer service agent performs it. It writes the recall record. It computes recall effectiveness."
export const e6_4_5: Element = {
  id: "6.4.5", level: 3, parent: E6_4,
  pcf_id: 20115,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("check", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Recall, words: "a recall under way" }, {
    expected: proposed([{ record: Recall }, { decision: StartRecallDecision }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Recall }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    gap: proposed({ computed: RecallEffectivenessComputation, from: E6_4_5 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "the recall counts what came back and gives no reason for what did not" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: EndRecallDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E6_4_4,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
