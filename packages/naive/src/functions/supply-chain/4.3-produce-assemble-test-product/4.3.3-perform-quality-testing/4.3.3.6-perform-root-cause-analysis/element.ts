import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CorrectiveActionRequest, NonconformanceTrend, NonconformanceTrendComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_3, E4_3_3_5, E4_3_3_6 } from "../../../handles.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 12046, name: "Perform root cause analysis"
// APQC PCF 8.0, element 12046, definition: "Using a technique that helps people answer the question of why a problem occurred in the first place. It seeks to identify the origin of a problem using a specific set of steps, with associated tools, to find the primary cause of the problem to determine what happened, why, and how to reduce the likelihood that it will happen again."
// Ours, printed from the slots below, name: "Diagnose each issue with a product that keeps failing its tests or its customers"
// Ours, printed from the slots below, definition: "Diagnose each issue with a product that keeps failing its tests or its customers, so that what has gone wrong with a product that keeps failing its tests or its customers is put right, and does not come back. What went wrong is stated by nonconformance trend, which activity 4.3.3.5 computes. Whom it harms, and how badly, is stated by the lot record and the support case record. Why it happened is stated by a corrective action request that activity 4.3.3.6 raises. What puts it right is stated by the corrective action record. Who answers for it is stated by the corrective action record. That it is over is shown by the corrective action record. It starts when the nonconformance trend record is written, the inspection record is written or the lot record is written. It reads the nonconformance trend, inspection, lot, production order and support case records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It raises a corrective action request."
export const e4_3_3_6: Element = {
  id: "4.3.3.6", level: 4, parent: E4_3_3,
  pcf_id: 12046,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("diagnose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Lot, words: "a product that keeps failing its tests or its customers" }, {
    what: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
    harmed: proposed([{ record: Lot }, { record: SupportCase }], TEMPLATE_DRAFT),
    cause: proposed({ request: CorrectiveActionRequest, raised_by: E4_3_3_6 }, TEMPLATE_DRAFT),
    fix: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    owner: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CorrectiveActionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: NonconformanceTrend, place: "inside" },
    { record: Inspection, place: "inside" },
    { record: Lot, place: "inside" },
    { record: ProductionOrder, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to find the primary cause of the problem to determine what happened , why , and how to reduce the likelihood that it will happen again", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
