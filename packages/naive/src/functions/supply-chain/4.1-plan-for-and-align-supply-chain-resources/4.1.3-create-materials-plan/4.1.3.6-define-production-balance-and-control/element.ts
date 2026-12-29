import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_3, E4_4_3_1 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";

// APQC PCF 8.0, element 14196, name: "Define production balance and control"
// APQC PCF 8.0, element 14196, definition: "Defining an equitable volume for the production of products/services that adheres to an equilibrium value, and creating a scheme of control for processing items. Create schematics for systematically planning, coordinating, and directing the manufacturing activities in line with the production balance determined."
// Ours, printed from the slots below, name: "Define the policy on how much to make so that parts and finished products stay in step"
// Ours, printed from the slots below, definition: "Define the policy on how much to make so that parts and finished products stay in step, so that every case of how much to make so that parts and finished products stay in step is decided the same way, without asking each time. The rules are stated by the production strategy record. Whom and what they bind is stated by the production strategy record. The figures it fixes are stated by the production strategy record. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from stock position, which activity 4.4.3.1 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no record says when this rule is read again. It starts when the procurement plan record is written. It reads the production strategy and procurement plan records. It is held to the function switch and labor and materials policy records. The supply chain agent performs it. It writes the production strategy record."
export const e4_1_3_6: Element = {
  id: "4.1.3.6", level: 4, parent: E4_1_3,
  pcf_id: 14196,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: ProductionStrategy, words: "how much to make so that parts and finished products stay in step" }, {
    rules: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    binds: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    limits: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when this rule is read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: ProductionStrategy, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionStrategy, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
