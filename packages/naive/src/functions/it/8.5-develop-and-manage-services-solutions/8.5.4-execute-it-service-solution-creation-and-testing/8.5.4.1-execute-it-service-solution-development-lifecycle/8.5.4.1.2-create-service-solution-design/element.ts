import { E8_5_4_1, E8_5_4_1_2, E8_5_4_1_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent, SolutionArchitectureDecision } from "../../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../../records/types/architecture-principle.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20811, name: "Create service/solution design"
// APQC PCF 8.0, element 20811, definition: "Formulating a design for service/solution that helps an organization to meet its objectives. Develop a new framework for molding the service/solution processes into a coherent and structured form."
// Ours, printed from the slots below, name: "Draw the design of each new piece of software in full detail"
// Ours, printed from the slots below, definition: "Draw the design of each new piece of software in full detail, so that whoever makes each new piece of software in full detail knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by a change request that task 8.5.4.1.2 raises. How it behaves in use is stated by a change request that task 8.5.4.1.2 raises. What it must stay within is stated by the architecture principle record and the venture data model record. Why this was chosen is stated by the solution architecture decision. That it works is shown by a change request that task 8.5.4.1.3 raises. It is approved only by the decision rights record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the requirement, product, architecture principle and venture data model records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_2: Element = {
  id: "8.5.4.1.2", level: 5, parent: E8_5_4_1,
  pcf_id: 20811,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("draw", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: Requirement, words: "each new piece of software in full detail" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_2 }, TEMPLATE_DRAFT),
    behaves: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_2 }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ArchitecturePrinciple }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    why: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_3 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet its objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
