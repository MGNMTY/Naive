import { E10_4_9 } from "../../../assets/handles.ts";
import { E13_1_4, E13_1_5, E13_4_4, E13_8_10, E13_8_11 } from "../../../capabilities/handles.ts";
import { E6_4, E6_4_4, E6_4_5 } from "../../handles.ts";
import { E12_3_2 } from "../../../external-relationships/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_1_2, E11_3_1, E11_3_6, E11_4_1, E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { CustomerServiceAgent, EndRecallDecision, RecallEffectiveness, RecallEffectivenessComputation, StartRecallDecision } from "../../../shared/owed.ts";
import { E1_3_1, E1_3_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { RecallHolder } from "../../../../records/types/recall-holder.record.ts";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const OpenRecallPeriodPassed = owed("open-recall-period-passed", "trigger", "a schedule with no module yet", "a period passes while a recall is open");

// APQC PCF 8.0, element 20115, name: "Monitor and audit recall effectiveness"
// APQC PCF 8.0, element 20115, definition: "Analyzing the effectiveness of product recalls."
// Ours, printed from the slots below, name: "Check the performance of a recall under way"
// Ours, printed from the slots below, definition: "Check the performance of a recall under way, so that where a recall under way falls short is seen while there is still time to act. What was expected is stated by the recall record and the start recall decision. What happened is stated by the recall record and the return authorisation record. How far apart the two are is recall effectiveness, which process 6.4.5 computes. Why they differ is stated by nothing, because the recall counts what came back and gives no reason for what did not. What is done about it is stated by the end recall decision. It starts when a period passes while a recall is open. It reads the recall, support case, return authorisation, sales order and recall holder records. The customer service agent performs it. It writes the recall and recall holder records. It computes recall effectiveness."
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
  outputs: [
    { record: RecallEffectiveness, type: "computed", place: "inside", by: RecallEffectivenessComputation },
    { record: Recall, type: "stored", place: "inside" },
    { record: RecallHolder, type: "stored", place: "inside" },
  ],
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Recall, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: RecallHolder, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: OpenRecallPeriodPassed }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E6_4_4,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_4_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
