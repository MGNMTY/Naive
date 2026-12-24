import { E8_5_3, E8_5_3_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ArchitectureConformanceComputation, Founder, SolutionArchitectureDecision } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20805, name: "Develop and maintain service/solution architectures"
// APQC PCF 8.0, element 20805, definition: "Creating and maintaining a services and solutions architecture over a network that can be revised as needed or even eliminated in case of inefficiencies."
// Ours, printed from the slots below, name: "Draw up the design of the main structure of each software solution"
// Ours, printed from the slots below, definition: "Draw up the design of the main structure of each software solution, so that whoever makes the main structure of each software solution knows what to make, and it does what it is for once made. What it must do is stated by the product record and the requirement record. Its parts, and how they fit, are stated by the solution architecture decision and the venture data model record. How it behaves in use is stated by the solution architecture decision. What it must stay within is stated by the architecture principle record, the constraints record and the budget record. Why this was chosen is stated by the solution architecture decision. That it works is shown by architecture conformance, which activity 8.5.3.7 computes. It is approved only by the decision rights record. It starts when a solution is designed or a solution is changed. It reads the architecture principle, constraints, product, requirement, budget and venture data model records. It is held to the decision rights record. The founder performs it. It records the solution architecture decision."
export const e8_5_3_6: Element = {
  id: "8.5.3.6", level: 4, parent: E8_5_3,
  pcf_id: 20805,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: SolutionArchitectureDecision, words: "the main structure of each software solution" }, {
    does: proposed([{ record: Product }, { record: Requirement }], TEMPLATE_DRAFT),
    made_of: proposed([{ decision: SolutionArchitectureDecision }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    behaves: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }, { record: Budget }], TEMPLATE_DRAFT),
    why: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
