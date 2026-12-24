import { E13_9, E13_9_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EhsPolicyDecision, EhsReportDocument } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 11193, name: "Manage EHS costs and benefits"
// APQC PCF 8.0, element 11193, definition: "Administering the costs and benefits of EHS management program. Evaluate program costs to ensure that the benefits of the program always outweigh its costs."
// Ours, printed from the slots below, name: "Weigh the cost of safe work and care for the environment"
// Ours, printed from the slots below, definition: "Weigh the cost of safe work and care for the environment, so that the business knows what safe work and care for the environment really takes, and whether it is worth it. The amount is stated by the EHS report record. What makes it go up or down is stated by nothing, because nothing written says what makes this cost go up or down. What it buys is stated by the EHS report record. What it is charged to is stated by the budget record. What is done about it is stated by the EHS policy decision. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the money summary record. It is held to the EHS policy record. The capabilities agent performs it. It compiles EHS report."
export const e13_9_3_1: Element = {
  id: "13.9.3.1", level: 4, parent: E13_9_3,
  pcf_id: 11193,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("weigh", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: E13_9, words: "safe work and care for the environment" }, {
    amount: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    cause: proposed({ none: "nothing written says what makes this cost go up or down" }, TEMPLATE_DRAFT),
    buys: proposed({ record: EhsReportDocument }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: Budget }, TEMPLATE_DRAFT),
    answer: proposed({ decision: EhsPolicyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MoneySummary, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the benefits of the program always outweigh its costs", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
