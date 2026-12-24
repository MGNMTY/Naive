import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_2_1 } from "../../../capabilities/handles.ts";
import { E8_5_1 } from "../../../it/handles.ts";
import { E3_1_2, E3_2_1, E3_2_3, E3_3_8 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2, E2_1_1, E2_1_2, E2_2, E2_2_3, E2_3_1, E2_3_2, E2_3_3 } from "../../handles.ts";
import { BugReported, ConceptSelectionDecision, FeedbackArrived, ProductsAgent, StakeholderProfile, TechnologyAssessment, VenturePhaseControl } from "../../../shared/owed.ts";
import { E1_3_1, E1_3_3, E1_4_1 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../../records/types/validation-plan.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

const SupportCaseArrived = owed("support-case-arrived", "trigger", "an event with no module yet", "a support case arrives");
const IdeaNamedByFounder = owed("idea-named-by-founder", "trigger", "an event with no module yet", "the founder names an idea in a meeting");

// APQC PCF 8.0, element 19669, name: "Generate new product/service concepts"
// APQC PCF 8.0, element 19669, definition: "Producing and defining ideologies for new product/service offerings."
// Ours, printed from the slots below, name: "Generate each idea for new products and better ones"
// Ours, printed from the slots below, definition: "Generate each idea for new products and better ones, so that a good idea for new products and better ones is not lost, and a weak one is dropped early. The thing itself is stated by the product capability record. Who had it is stated by the validation feedback record, the support case record, the bug record and the validation interview record. The need it would meet is stated by the validation problem record. What it could be worth is stated by the product capability record. The cheapest way to find out is stated by the validation plan record. Whether it is taken up, kept or dropped is stated by the concept selection decision. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product, product capability, bug, technology assessment, validation problem, stakeholder profile, goal, validation interview, validation feedback, support case and competitor records. It is held to the goal and venture phase records. The products agent performs it. It writes the product capability record."
export const e2_2_2: Element = {
  id: "2.2.2", level: 3, parent: E2_2,
  pcf_id: 19669,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("generate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IdeaTemplate, { of: ProductCapability, words: "new products and better ones" }, {
    what: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    from: proposed([{ record: ValidationFeedback }, { record: SupportCase }, { record: Bug }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    worth: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    test: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    fate: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: TechnologyAssessment, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Competitor, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Goal, source: E2 },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FeedbackArrived },
    { kind: "event", ref: SupportCaseArrived },
    { kind: "event", ref: BugReported },
    { kind: "event", ref: IdeaNamedByFounder },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E2_1_1,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E1_4_1,"kind":"input"},{"to":E2_1_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E2_3_2,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
