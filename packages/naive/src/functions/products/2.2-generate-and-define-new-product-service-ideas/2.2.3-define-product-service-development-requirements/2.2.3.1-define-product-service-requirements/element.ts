import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_3 } from "../../../handles.ts";
import { ProductsAgent, StakeholderProfile, TermEngineControl } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 11331, name: "Define product/service requirements"
// APQC PCF 8.0, element 11331, definition: "Determining requirements related to the creation of the product/service. Explain potential achievements that could be made."
// Ours, printed from the slots below, name: "Define each requirement of a new or improved product"
// Ours, printed from the slots below, definition: "Define each requirement of a new or improved product, so that whoever makes a new or improved product, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record, the obligation record, the constraints record and the validation problem record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the requirement, product capability, goal, obligation, constraints, stakeholder profile, validation problem, validation interview, industry anatomy and connection records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the requirement record."
export const e2_2_3_1: Element = {
  id: "2.2.3.1", level: 4, parent: E2_2_3,
  pcf_id: 11331,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a new or improved product" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: Obligation }, { record: Constraints }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3 },
    { ref: TermEngineControl, source: E2_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
