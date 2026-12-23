// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_1_1, E2_1_2, E2_2, E2_2_2, E2_2_3, E2_3_1, E2_3_2, E2_3_3 } from "./handles.ts";
import { E13_2_1 } from "../../capabilities/pcf/handles.ts";
import { E8_5_1 } from "../../it/pcf/handles.ts";
import { E3_1_2, E3_2_1, E3_2_3, E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_3_1, E1_3_3, E1_4_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, IdeaTemplate, NeedTemplate } from "../../metamodel/head-nouns.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FounderIdea } from "../../../records/types/founder-idea.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationPlan } from "../../../records/types/validation-plan.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const ConceptSelectionDecision = owed("concept-selection", "decision", "a decision kind with no module yet", "concept selection");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const TechnologyAssessment = owed("technology-assessment", "record-type", "the function views name it; its schema is not built");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BugReported = owed("bug-reported", "trigger", "an event with no module yet", "a bug is reported");
const FeedbackArrived = owed("feedback-arrived", "trigger", "an event with no module yet", "feedback arrives");
const IdeaNamedByFounder = owed("idea-named-by-founder", "trigger", "an event with no module yet", "the founder names an idea in a meeting");
const SupportCaseArrived = owed("support-case-arrived", "trigger", "an event with no module yet", "a support case arrives");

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

// APQC PCF 8.0, element 19986, name: "Gather new product/service ideas and requirements"
// APQC PCF 8.0, element 19986, definition: "Collecting necessary items, documents, regulatory requirements, etc., based on Generate and define new product/service ideas [19698]"
// Ours, printed from the slots below, name: "Gather each idea for a new product as customers and staff raise it"
// Ours, printed from the slots below, definition: "Gather each idea for a new product as customers and staff raise it, so that a good idea for a new product as customers and staff raise it is not lost, and a weak one is dropped early. The thing itself is stated by the product capability record. Who had it is stated by the validation feedback record, the validation interview record, the support case record and the founder idea record. The need it would meet is stated by the validation interview record and the support case record. What it could be worth is stated by nothing, because an idea that has just come in has not been weighed yet. The cheapest way to find out is stated by nothing, because an idea that has just come in has no test yet. Whether it is taken up, kept or dropped is stated by the product capability record. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product capability, validation feedback, validation interview, support case and bug records. It is held to the goal and venture phase records. The products agent performs it. It writes the product capability record."
export const e2_2_2_1: Element = {
  id: "2.2.2.1", level: 4, parent: E2_2_2,
  pcf_id: 19986,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IdeaTemplate, { of: ProductCapability, words: "a new product as customers and staff raise it" }, {
    what: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    from: proposed([{ record: ValidationFeedback }, { record: ValidationInterview }, { record: SupportCase }, { record: FounderIdea }], TEMPLATE_DRAFT),
    need: proposed([{ record: ValidationInterview }, { record: SupportCase }], TEMPLATE_DRAFT),
    worth: proposed({ none: "an idea that has just come in has not been weighed yet" }, TEMPLATE_DRAFT),
    test: proposed({ none: "an idea that has just come in has no test yet" }, TEMPLATE_DRAFT),
    fate: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19987, name: "Analyze new product/service ideas and requirements"
// APQC PCF 8.0, element 19987, definition: "Assessing and reviewing the concepts and requirements of Generate and define new product/service ideas [19698]"
// Ours, printed from the slots below, name: "Work out each need of the customers a new product idea is for"
// Ours, printed from the slots below, definition: "Work out each need of the customers a new product idea is for, so that the business can tell which needs of the customers a new product idea is for are worth meeting, and when one has been met. Who has it is stated by the stakeholder profile record and the validation problem record. What is lacking is stated by the validation problem record. Whether it is needed or wanted is stated by nothing, because no record says whether customers need a thing or only want it. How often it is felt, and what it costs, is stated by the validation problem record. How it is met today is stated by the competitor record and the validation interview record. That it is real is shown by the validation interview record. What would count as met is stated by the product capability record. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product capability, validation problem, validation interview, stakeholder profile and competitor records. It is held to the goal and venture phase records. The products agent performs it. It writes the product capability record."
export const e2_2_2_2: Element = {
  id: "2.2.2.2", level: 4, parent: E2_2_2,
  pcf_id: 19987,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(NeedTemplate, { of: ValidationProblem, words: "the customers a new product idea is for" }, {
    who: proposed([{ record: StakeholderProfile }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    lack: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record says whether customers need a thing or only want it" }, TEMPLATE_DRAFT),
    weight: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    met_today: proposed([{ record: Competitor }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    evidence: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    met_when: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19988, name: "Evaluate new product/service inputs and requirements"
// APQC PCF 8.0, element 19988, definition: "Assessing and reviewing the required inputs and necessary elements such as automation, technology, hardware installation, regulatory requirements, certifications, etc., for new products/services through defined process and analysis."
// Ours, printed from the slots below, name: "Carry out the assessment of what a new product idea is worth for the effort it takes"
// Ours, printed from the slots below, definition: "Carry out the assessment of what a new product idea is worth for the effort it takes, so that whether what a new product idea is worth for the effort it takes is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record. It is held against the goal record. The evidence is stated by the stakeholder profile record and the technology assessment record. What was found is stated by the product capability record. Who judges is stated by the decision rights record. What is done about it is stated by the concept selection decision. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product capability, goal, stakeholder profile and technology assessment records. It is held to the goal record. The products agent performs it. It writes the product capability record."
export const e2_2_2_3: Element = {
  id: "2.2.2.3", level: 4, parent: E2_2_2,
  pcf_id: 19988,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ProductCapability, words: "what a new product idea is worth for the effort it takes" }, {
    of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: StakeholderProfile }, { record: TechnologyAssessment }], TEMPLATE_DRAFT),
    found: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: TechnologyAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Goal, source: E2_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19989, name: "Formulate new product/service concepts"
// APQC PCF 8.0, element 19989, definition: "Devising ideas and elements necessary for thoughts on new product/service development."
// Ours, printed from the slots below, name: "Shape each idea for a new product that is worth building"
// Ours, printed from the slots below, definition: "Shape each idea for a new product that is worth building, so that a good idea for a new product that is worth building is not lost, and a weak one is dropped early. The thing itself is stated by the product capability record. Who had it is stated by the product capability record. The need it would meet is stated by the validation problem record. What it could be worth is stated by the product capability record. The cheapest way to find out is stated by the validation plan record and the technology assessment record. Whether it is taken up, kept or dropped is stated by the concept selection decision. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product capability, product and technology assessment records. It is held to the venture phase record. The products agent performs it. It writes the product capability record."
export const e2_2_2_4: Element = {
  id: "2.2.2.4", level: 4, parent: E2_2_2,
  pcf_id: 19989,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("shape", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: ProductCapability, words: "a new product that is worth building" }, {
    what: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    from: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    worth: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    test: proposed([{ record: ValidationPlan }, { record: TechnologyAssessment }], TEMPLATE_DRAFT),
    fate: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Product, place: "inside" },
    { record: TechnologyAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: VenturePhaseControl, source: E2_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10068, name: "Identify potential improvements to existing products and services"
// APQC PCF 8.0, element 10068, definition: "Defining potential enhancements to current products/services in order to take advantage of a shift in market expectations. Identify how the existing line of products/services may be revised--through enhancements to individual solutions or across-the-board renovations--in order to capitalize on present opportunities in the market."
// Ours, printed from the slots below, name: "Find each idea for improving a product already on sale"
// Ours, printed from the slots below, definition: "Find each idea for improving a product already on sale, so that a good idea for improving a product already on sale is not lost, and a weak one is dropped early. The thing itself is stated by the product capability record. Who had it is stated by the validation feedback record, the support case record and the bug record. The need it would meet is stated by the support case record and the competitor record. What it could be worth is stated by the product capability record. The cheapest way to find out is stated by the validation plan record. Whether it is taken up, kept or dropped is stated by the concept selection decision. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product, product capability, bug, support case, validation feedback and competitor records. It is held to the goal record. The products agent performs it. It writes the product capability record."
export const e2_2_2_5: Element = {
  id: "2.2.2.5", level: 4, parent: E2_2_2,
  pcf_id: 10068,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Product, words: "improving a product already on sale" }, {
    what: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    from: proposed([{ record: ValidationFeedback }, { record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    need: proposed([{ record: SupportCase }, { record: Competitor }], TEMPLATE_DRAFT),
    worth: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    test: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    fate: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Goal, source: E2_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("capitalize on present opportunities in the market", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
