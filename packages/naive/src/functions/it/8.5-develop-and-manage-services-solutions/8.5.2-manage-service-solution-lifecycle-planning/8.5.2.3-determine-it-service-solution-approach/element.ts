import { E8_5_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SolutionLifecycleDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20796, name: "Determine IT service/solution approach"
// APQC PCF 8.0, element 20796, definition: "Determining an approach to create a base for delivering IT service/solution aligned with overall business needs while maintaining a tight control on delivery and costs."
// Ours, printed from the slots below, name: "Make the decision about how each software solution is provided and run"
// Ours, printed from the slots below, definition: "Make the decision about how each software solution is provided and run, so that the choice about how each software solution is provided and run is made once, by the one who may make it, for reasons that can be read later. The question is stated by the solution lifecycle decision. What could be chosen is stated by the solution lifecycle decision. The options are judged by the product record and the product capability record. What is known about each option is stated by the connection record and the spend register record. Who may decide is stated by the decision rights record. What follows from it is stated by the connection record. It starts when a solution is adopted or a notice of end of life arrives. It reads the product, product capability, connection, spend register, project, requirement and budget records. It is held to the decision rights record. The founder performs it. It writes the decision record, project and request records. It records the solution lifecycle decision."
export const e8_5_2_3: Element = {
  id: "8.5.2.3", level: 4, parent: E8_5_2,
  pcf_id: 20796,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: SolutionLifecycleDecision, words: "how each software solution is provided and run" }, {
    question: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Connection }, { record: SpendRegister }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionLifecycleDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create a base for delivering IT service / solution aligned with overall business needs while maintaining a tight control on delivery and costs", DEFINITION_CUE, 0.94),
  arrows: derived(readersOfWhatItWrites),
};
