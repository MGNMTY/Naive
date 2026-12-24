import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_2_1, E13_2_3, E13_4_1, E13_8_2 } from "../../../capabilities/handles.ts";
import { E9_1_2, E9_4_1 } from "../../../finance/handles.ts";
import { E8_5_1 } from "../../../it/handles.ts";
import { E3_3_8 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2, E2_2 } from "../../handles.ts";
import { ConsiderBundleRequest, ObligationChanged, ProductsAgent, StakeholderProfile, SupportModelRequest, SupportPolicyChanged, TermEngineControl } from "../../../shared/owed.ts";
import { E1_3_1, E1_3_3 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { ValidationInterview } from "../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

const CapabilityScoredAboveLine = owed("capability-scored-above-line", "trigger", "an event with no module yet", "a capability is proposed with a score above the line");

// APQC PCF 8.0, element 19990, name: "Define product/service development requirements"
// APQC PCF 8.0, element 19990, definition: "Encompassing the identification and capture of new product/service requirements or potential improvements to current products/services. Collaborating with members of the supply chain to ensure the feasibility of what is being defined in the requirements. For example, a product with manufacturing requirements that supply chain cannot currently fulfill requires a corporate decision to either upgrade manufacturing capabilities or abandon the new product. Enterprise-level effects and needs must be considered. Depending on the nature of the final product or service, these requirements are often defined as a set of abilities, such as availability or reliability, that influence product development decisions."
// Ours, printed from the slots below, name: "Define each requirement of a product and the support that comes with it"
// Ours, printed from the slots below, definition: "Define each requirement of a product and the support that comes with it, so that whoever makes a product and the support that comes with it, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record, the obligation record and the validation problem record. What must meet it is stated by the product capability record and the support policy record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the requirement, product capability, goal, stakeholder profile, validation problem, constraints, validation interview, obligation, industry anatomy, support policy, support case, opportunity and connection records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the requirement record. It raises a support model request and a request to consider bundle."
export const e2_2_3: Element = {
  id: "2.2.3", level: 3, parent: E2_2,
  pcf_id: 19990,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ProductCapability, words: "a product and the support that comes with it" }, {
    must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: Obligation }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: ProductCapability }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Requirement, type: "stored", place: "inside" },
    { record: SupportModelRequest, type: "stored", place: "inside" },
    { record: ConsiderBundleRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Obligation, source: E2 },
    { ref: TermEngineControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityScoredAboveLine },
    { kind: "event", ref: ObligationChanged },
    { kind: "event", ref: SupportPolicyChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the feasibility of what is being defined in the requirements", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: proposed([{"to":E13_2_3,"kind":"input"},{"to":E9_4_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_8_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
