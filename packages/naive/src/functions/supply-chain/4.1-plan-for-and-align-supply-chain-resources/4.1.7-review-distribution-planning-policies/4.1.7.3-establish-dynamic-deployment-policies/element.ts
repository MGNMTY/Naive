import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DispatchAttainment, DispatchAttainmentComputation, DistributionNetworkDecision, ProductAvailabilityComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5_8, E4_1_7, E4_4_3_3 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10266, name: "Establish dynamic deployment policies"
// APQC PCF 8.0, element 10266, definition: "Creating strategic guidelines on the availability of the products at all the distribution centers. Create a dynamic network to ensure availability at all times, even in cases of defaults."
// Ours, printed from the slots below, name: "Set the policy on moving stock between places when demand shifts or a place runs out"
// Ours, printed from the slots below, definition: "Set the policy on moving stock between places when demand shifts or a place runs out, so that every case of moving stock between places when demand shifts or a place runs out is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from dispatch attainment, which activity 4.1.5.8 computes and product availability, which activity 4.4.3.3 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the distribution network decision is taken. It reads the distribution network and dispatch attainment records. It is held to the decision rights record. The supply chain agent performs it. It writes the policy record."
export const e4_1_7_3: Element = {
  id: "4.1.7.3", level: 4, parent: E4_1_7,
  pcf_id: 10266,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: InventoryItem, words: "moving stock between places when demand shifts or a place runs out" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, { computed: ProductAvailabilityComputation, from: E4_4_3_3 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DistributionNetworkDecision, place: "inside" },
    { record: DispatchAttainment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure availability at all times", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
