import { E8_2_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, PromoteConceptDecision } from "../../../../shared/owed.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { PreRegistration } from "../../../../../records/types/pre-registration.record.ts";
import { ResearchSynthesis } from "../../../../../records/types/research-synthesis.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20939, name: "Evaluate IT research project outcomes"
// APQC PCF 8.0, element 20939, definition: "Assessing IT research projects based on defined outcome expectations."
// Ours, printed from the slots below, name: "Make the assessment of the result of trying out a new technology"
// Ours, printed from the slots below, definition: "Make the assessment of the result of trying out a new technology, so that whether the result of trying out a new technology is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record. It is held against the bet record and the project record. The evidence is stated by the bet record and the project record. What was found is stated by the bet record and the promote concept decision. Who judges is stated by the decision rights record. What is done about it is stated by the promote concept decision. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the project, bet and pre registration records. It is held to the decision rights record. The IT agent performs it. It writes the pre registration, research synthesis and request records. It records the promote concept decision."
export const e8_2_7_5: Element = {
  id: "8.2.7.5", level: 4, parent: E8_2_7,
  pcf_id: 20939,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "the result of trying out a new technology" }, {
    of: proposed({ record: Project }, TEMPLATE_DRAFT),
    against: proposed([{ record: Bet }, { record: Project }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Bet }, { record: Project }], TEMPLATE_DRAFT),
    found: proposed([{ record: Bet }, { decision: PromoteConceptDecision }], TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PromoteConceptDecision, type: "stored", place: "inside" },
    { record: PreRegistration, type: "stored", place: "inside" },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Bet, place: "inside" },
    { record: PreRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
