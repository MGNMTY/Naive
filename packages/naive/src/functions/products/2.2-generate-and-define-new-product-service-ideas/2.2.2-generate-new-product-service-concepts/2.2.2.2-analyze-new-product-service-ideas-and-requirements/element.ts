import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_2 } from "../../../handles.ts";
import { ProductsAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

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
