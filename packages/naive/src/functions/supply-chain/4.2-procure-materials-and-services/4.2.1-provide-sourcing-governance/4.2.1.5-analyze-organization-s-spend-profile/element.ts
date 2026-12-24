import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CostTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SpendProfile, SpendProfileComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_1, E4_2_1_5 } from "../../../handles.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 10285, name: "Analyze organization’s spend profile"
// APQC PCF 8.0, element 10285, definition: "Evaluating the spend profile of the organization. Collect, cleanse, classify, and analyze the procurement data with the purpose of reducing procurement costs, improving efficiency, and monitoring compliance."
// Ours, printed from the slots below, name: "Analyze the cost of everything the business buys"
// Ours, printed from the slots below, definition: "Analyze the cost of everything the business buys, so that the business knows what everything the business buys really takes, and whether it is worth it. The amount is stated by spend profile, which activity 4.2.1.5 computes. What makes it go up or down is stated by the purchase order record. What it buys is stated by the spend register record and the purchase order record. What it is charged to is stated by the spend register record. What is done about it is stated by the procurement plan record. It starts when a person switches on procuring materials and services, the budget changes or the spend profile crosses a line. It reads the spend register and purchase order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes spend profile."
export const e4_2_1_5: Element = {
  id: "4.2.1.5", level: 4, parent: E4_2_1,
  pcf_id: 10285,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.6), content: proposed("analyze", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: SpendRegister, words: "everything the business buys" }, {
    amount: proposed({ computed: SpendProfileComputation, from: E4_2_1_5 }, TEMPLATE_DRAFT),
    cause: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    buys: proposed([{ record: SpendRegister }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    charged_to: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    answer: proposed({ record: ProcurementPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SpendProfile, type: "computed", place: "inside", by: SpendProfileComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
