import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InfrastructureRequest, PlantModelComputation, ProductionPerformanceComputation, SupplyChainAgent, SupplyChainsOwnApprovedPoliciesControl } from "../../../../shared/owed.ts";
import { E4_1_1, E4_1_1_9, E4_3_1_1, E4_3_2_6 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";

// APQC PCF 8.0, element 14194, name: "Define production workplace layout and infrastructure"
// APQC PCF 8.0, element 14194, definition: "Determining the floor plans for the processing facility that is meant for delivering finished products/services. Identify the totality of infrastructure needed for using this space in the manufacturing process, including machinery, factory floors, offices, and furniture."
// Ours, printed from the slots below, name: "Define the design of the workplace where products are made"
// Ours, printed from the slots below, definition: "Define the design of the workplace where products are made, so that whoever makes the workplace where products are made knows what to make, and it does what it is for once made. What it must do is stated by the production strategy record. Its parts, and how they fit, are stated by the production strategy record, the fixed asset record and an infrastructure request that activity 4.1.1.9 raises. How it behaves in use is stated by plant model, which activity 4.3.1.1 computes. What it must stay within is stated by the budget record and the obligation record. Why this was chosen is stated by nothing, because no record says why this workplace was chosen over another. That it works is shown by production performance, which activity 4.3.2.6 computes. It is approved only by the decision rights record. It starts when a person switches on planning and aligning supply chain resources, a goal changes, a product line changes or the intake of a new business is finished. It reads the production strategy and fixed asset records. It is held to the Supply chain's own approved policies record. The supply chain agent performs it. It writes the production strategy record. It raises an infrastructure request."
export const e4_1_1_9: Element = {
  id: "4.1.1.9", level: 4, parent: E4_1_1,
  pcf_id: 14194,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.57), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: FixedAsset, words: "the workplace where products are made" }, {
    does: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductionStrategy }, { record: FixedAsset }, { request: InfrastructureRequest, raised_by: E4_1_1_9 }], TEMPLATE_DRAFT),
    behaves: proposed({ computed: PlantModelComputation, from: E4_3_1_1 }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Budget }, { record: Obligation }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this workplace was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionStrategy, type: "stored", place: "inside" },
    { record: InfrastructureRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupplyChainsOwnApprovedPoliciesControl, source: E4_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
