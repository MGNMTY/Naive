// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E2, E2_1_1, E2_2, E2_2_1, E2_2_2, E2_2_3, E2_3_1 } from "./handles.ts";
import { E13_4_1 } from "../../capabilities/pcf/handles.ts";
import { E8_2_1, E8_5_1, E8_6_4 } from "../../it/pcf/handles.ts";
import { E3_2_1 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_2_8, E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ProjectTemplate, TechnologyTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { CompetitorSignals } from "../../../records/types/competitor-signals.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ConceptSelectionDecision = owed("concept-selection", "decision", "a decision kind with no module yet", "concept selection");
const TechnologyAssessment = owed("technology-assessment", "record-type", "the function views name it; its schema is not built");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BetNeedsTechnology = owed("bet-needs-technology", "trigger", "an event with no module yet", "a bet needs a technology");
const TechnologyNamedByFounder = owed("technology-named-by-founder", "trigger", "an event with no module yet", "the founder names a technology");
const TechnologyShiftNamed = owed("technology-shift-named", "trigger", "an event with no module yet", "Strategy's industry anatomy names a technology shift");

// APQC PCF 8.0, element 10065, name: "Perform discovery research"
// APQC PCF 8.0, element 10065, definition: "Coordinating R&D activity to identify new technologies to integrate into the revamped portfolio of products/services. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct early-stage R&D activity to close gaps between existing solution offerings and changing market expectations. Triangulate appropriate technologies that can support the development of a revised product/service portfolio."
// Ours, printed from the slots below, name: "Study each technology open to the business"
// Ours, printed from the slots below, definition: "Study each technology open to the business, so that the business keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the validation problem record. How the product meets that need today is stated by the product capability record and the connection record. How fast it changes is stated by the industry anatomy record. What could replace it is stated by the technology assessment record and the competitor signals record. It starts when Strategy's industry anatomy names a technology shift, a bet needs a technology or the founder names a technology. It reads the technology assessment, product capability, industry anatomy, connection, constraints, bet, competitor and competitor signals records. It is held to the constraints and budget records. The products agent performs it. It writes the technology assessment and product capability records."
export const e2_2_1: Element = {
  id: "2.2.1", level: 3, parent: E2_2,
  pcf_id: 10065,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.43), content: proposed("study", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TechnologyTemplate, { of: TechnologyAssessment, words: "the business" }, {
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    today: proposed([{ record: ProductCapability }, { record: Connection }], TEMPLATE_DRAFT),
    pace: proposed({ record: IndustryAnatomy }, TEMPLATE_DRAFT),
    replacement: proposed([{ record: TechnologyAssessment }, { record: CompetitorSignals }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TechnologyAssessment, type: "stored", place: "inside" },
    { record: ProductCapability, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: CompetitorSignals, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Constraints, source: E2 },
    { ref: Budget, source: E2 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TechnologyShiftNamed },
    { kind: "event", ref: BetNeedsTechnology },
    { kind: "event", ref: TechnologyNamedByFounder },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to close gaps between existing solution offerings and changing market expectations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E2_2_2,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E8_2_1,"kind":"input"},{"to":E8_6_4,"kind":"input"},{"to":E1_2_8,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10070, name: "Identify new technologies"
// APQC PCF 8.0, element 10070, definition: "Determining new technologies to revise the portfolio of solution offerings. Identify recently developed technological advances that can be leveraged in the development or advancement of the organization's product/service portfolio. Enlist senior management in conjunction with personnel responsible for the design, processing, and delivery of products/services. Have the organization's research division(s) carry out the process."
// Ours, printed from the slots below, name: "Look for each technology open to a product that does not use it yet"
// Ours, printed from the slots below, definition: "Look for each technology open to a product that does not use it yet, so that a product that does not use it yet keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the bet record. How the product meets that need today is stated by the connection record. How fast it changes is stated by the industry anatomy record. What could replace it is stated by the technology assessment record, the competitor record and the competitor signals record. It starts when Strategy's industry anatomy names a technology shift, a bet needs a technology or the founder names a technology. It reads the technology assessment, industry anatomy, connection, bet, competitor and competitor signals records. It is held to the constraints and budget records. The products agent performs it. It writes the technology assessment record."
export const e2_2_1_1: Element = {
  id: "2.2.1.1", level: 4, parent: E2_2_1,
  pcf_id: 10070,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("look for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TechnologyTemplate, { of: TechnologyAssessment, words: "a product that does not use it yet" }, {
    need: proposed({ record: Bet }, TEMPLATE_DRAFT),
    today: proposed({ record: Connection }, TEMPLATE_DRAFT),
    pace: proposed({ record: IndustryAnatomy }, TEMPLATE_DRAFT),
    replacement: proposed([{ record: TechnologyAssessment }, { record: Competitor }, { record: CompetitorSignals }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TechnologyAssessment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: CompetitorSignals, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to revise the portfolio of solution offerings", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10071, name: "Develop new technologies"
// APQC PCF 8.0, element 10071, definition: "Developing new technologies from scratch to integrate into a revised portfolio of solutions. Develop new technological processes, models, and/or implements in- house, with the objective of improving existing solutions or creating new ones. Consider market realities, as well as the portfolio of products/services. Assess the results in conjunction with senior executives and personnel responsible for the design, processing, and delivery of these solutions. Engage the R&D function, and consider external sources such as offshore providers, specialized research agencies, and crowdsourcing communities."
// Ours, printed from the slots below, name: "Run the project for making and trying out a new technology"
// Ours, printed from the slots below, definition: "Run the project for making and trying out a new technology, so that making and trying out a new technology is finished once, on time, for what was agreed. What it makes is stated by the technology assessment record. What is in it and out of it is stated by the bet record and the constraints record. When it starts and ends is stated by nothing, because no record says when a trial of a technology starts and ends. The money and hours it may use are stated by the budget record and the technology assessment record. Who works on it is stated by the team plan record. What could stop it is stated by the constraints record. The result is accepted only by the decision rights record. It starts when Strategy's industry anatomy names a technology shift, a bet needs a technology or the founder names a technology. It reads the technology assessment, connection and bet records. It is held to the constraints and budget records. The products agent performs it. It writes the technology assessment record."
export const e2_2_1_2: Element = {
  id: "2.2.1.2", level: 4, parent: E2_2_1,
  pcf_id: 10071,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: TechnologyAssessment, words: "making and trying out a new technology" }, {
    result: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
    scope: proposed([{ record: Bet }, { record: Constraints }], TEMPLATE_DRAFT),
    dates: proposed({ none: "no record says when a trial of a technology starts and ends" }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: TechnologyAssessment }], TEMPLATE_DRAFT),
    people: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    risks: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TechnologyAssessment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Bet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Constraints, source: E2_2_1 },
    { ref: Budget, source: E2_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10072, name: "Assess feasibility of integrating new leading technologies into product/service concepts"
// APQC PCF 8.0, element 10072, definition: "Appraising the feasibility of integrating new technologies, whether developed as a custom solution or adopted from an external source, into revised portfolio of solution offerings. Examine recently developed technological advances for suitability to incorporate them into the concept of revised and/or new solution offerings. Enlist senior management, in consultation with in-house personnel responsible for the design, processing, and delivery of these solutions, as well as key supply-chain stakeholders."
// Ours, printed from the slots below, name: "Carry out the assessment of a new technology's fit with a planned product"
// Ours, printed from the slots below, definition: "Carry out the assessment of a new technology's fit with a planned product, so that whether a new technology's fit with a planned product is good enough is known from evidence, and something is done about it. What is looked at is stated by the technology assessment record and the product capability record. It is held against the constraints record. The evidence is stated by the technology assessment record. What was found is stated by the technology assessment record and the product capability record. Who judges is stated by the decision rights record. What is done about it is stated by the concept selection decision. It starts when Strategy's industry anatomy names a technology shift, a bet needs a technology or the founder names a technology. It reads the technology assessment, product capability and constraints records. It is held to the constraints record. The products agent performs it. It writes the product capability and technology assessment records."
export const e2_2_1_3: Element = {
  id: "2.2.1.3", level: 4, parent: E2_2_1,
  pcf_id: 10072,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TechnologyAssessment, words: "a new technology's fit with a planned product" }, {
    of: proposed([{ record: TechnologyAssessment }, { record: ProductCapability }], TEMPLATE_DRAFT),
    against: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
    found: proposed([{ record: TechnologyAssessment }, { record: ProductCapability }], TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: TechnologyAssessment, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Constraints, source: E2_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to incorporate them into the concept of revised and/or new solution offerings", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
