import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CarrierPerformanceComputation, LastMileQualityComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_1, E4_4_4_2, E4_4_5_4 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 10346, name: "Develop and maintain delivery service policy"
// APQC PCF 8.0, element 10346, definition: "Establishing rules and regulations, as well as the terms and conditions regarding the delivery of service by the company. Develop a delivery plan that specifies what, how, when, and in which way to deliver services to the customer."
// Ours, printed from the slots below, name: "Write and keep up the policy on how, when and where orders are delivered"
// Ours, printed from the slots below, definition: "Write and keep up the policy on how, when and where orders are delivered, so that every case of how, when and where orders are delivered is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from carrier performance, which activity 4.4.4.2 computes and last mile quality, which activity 4.4.5.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the procurement plan record is written. It reads the support policy and procurement plan records. It is held to the decision rights record. The supply chain agent performs it. It writes the policy record."
export const e4_4_1_4: Element = {
  id: "4.4.1.4", level: 4, parent: E4_4_1,
  pcf_id: 10346,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Shipment, words: "how, when and where orders are delivered" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ computed: CarrierPerformanceComputation, from: E4_4_4_2 }, { computed: LastMileQualityComputation, from: E4_4_5_4 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
