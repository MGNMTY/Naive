// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E2 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { IdeaTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FounderIdea } from "../../../records/types/founder-idea.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationPlan } from "../../../records/types/validation-plan.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ConceptSelectionDecision = owed("concept-selection", "decision", "a decision kind with no module yet", "concept selection");
const TechnologyAssessment = owed("technology-assessment", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 19698, name: "Generate and define new product/service ideas"
// APQC PCF 8.0, element 19698, definition: "Identifying and describing new product or service thoughts based on organizational objectives/targets."
// Ours, printed from the slots below, name: "Find and define each idea for what the business could offer next"
// Ours, printed from the slots below, definition: "Find and define each idea for what the business could offer next, so that a good idea for what the business could offer next is not lost, and a weak one is dropped early. The thing itself is stated by the product capability record and the technology assessment record. Who had it is stated by the validation feedback record, the support case record and the founder idea record. The need it would meet is stated by the validation problem record. What it could be worth is stated by the product capability record. The cheapest way to find out is stated by the validation plan record. Whether it is taken up, kept or dropped is stated by the concept selection decision. Its other object is each requirement of what the business offers next, so that whoever makes what the business offers next, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record. Where it comes from is stated by the goal record, the obligation record and the validation problem record. What must meet it is stated by the product capability record. By when it must hold is stated by the requirement record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. It starts when Strategy's industry anatomy names a technology shift, a bet needs a technology, the founder names a technology, feedback arrives, a support case arrives, a bug is reported, the founder names an idea in a meeting, a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the bet, competitor signals, product, bug, validation feedback, competitor, goal, stakeholder profile, validation problem, constraints, validation interview, obligation, industry anatomy, support policy, support case, opportunity and connection records. It is held to the constraints, budget, goal, venture phase, obligation and term engine (EE-095) for classification terms records. The products agent performs it. It writes the technology assessment, product capability and requirement records. It raises a support model request and a request to consider bundle."
export const e2_2: Element = {
  id: "2.2", level: 2, parent: E2,
  pcf_id: 19698,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("find and define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: ProductCapability, words: "what the business could offer next" }, {
    what: proposed([{ record: ProductCapability }, { record: TechnologyAssessment }], TEMPLATE_DRAFT),
    from: proposed([{ record: ValidationFeedback }, { record: SupportCase }, { record: FounderIdea }], TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    worth: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    test: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    fate: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(RequirementTemplate, { of: ProductCapability, words: "what the business offers next" }, {
      must_hold: proposed({ record: Requirement }, TEMPLATE_DRAFT),
      asked_by: proposed([{ record: Goal }, { record: Obligation }, { record: ValidationProblem }], TEMPLATE_DRAFT),
      met_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
      due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
      check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
