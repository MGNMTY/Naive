import { E8_2_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, PromoteConceptDecision, TechnologyAssessment } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { Signal } from "../../../../../records/types/signal.record.ts";

// APQC PCF 8.0, element 20701, name: "Analyze emerging technology concepts"
// APQC PCF 8.0, element 20701, definition: "Assessing new and future technologies relevant to the organization's vision of its IT capabilities."
// Ours, printed from the slots below, name: "Make the assessment of each new technology that may matter to the business"
// Ours, printed from the slots below, definition: "Make the assessment of each new technology that may matter to the business, so that whether each new technology that may matter to the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the signal record and the technology assessment record. It is held against the goal record and the promote concept decision. The evidence is stated by the industry anatomy record and the signal record. What was found is stated by the promote concept decision. Who judges is stated by the decision rights record. What is done about it is stated by the promote concept decision. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the industry anatomy record. It is held to the decision rights record. The IT agent performs it. It records the promote concept decision."
export const e8_2_7_2: Element = {
  id: "8.2.7.2", level: 4, parent: E8_2_7,
  pcf_id: 20701,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TechnologyAssessment, words: "each new technology that may matter to the business" }, {
    of: proposed([{ record: Signal }, { record: TechnologyAssessment }], TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { decision: PromoteConceptDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: IndustryAnatomy }, { record: Signal }], TEMPLATE_DRAFT),
    found: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromoteConceptDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: IndustryAnatomy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
