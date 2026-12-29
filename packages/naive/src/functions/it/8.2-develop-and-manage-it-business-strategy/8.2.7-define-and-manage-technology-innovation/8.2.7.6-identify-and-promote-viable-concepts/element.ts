import { E8_2_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PromoteConceptDecision } from "../../../../shared/owed.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { PreRegistration } from "../../../../../records/types/pre-registration.record.ts";
import { ResearchSynthesis } from "../../../../../records/types/research-synthesis.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20704, name: "Identify and promote viable concepts"
// APQC PCF 8.0, element 20704, definition: "Determine project viability. Promote relevant IT innovations that meet business objectives."
// Ours, printed from the slots below, name: "Make the decision about which tried technology the business takes up"
// Ours, printed from the slots below, definition: "Make the decision about which tried technology the business takes up, so that the choice about which tried technology the business takes up is made once, by the one who may make it, for reasons that can be read later. The question is stated by the promote concept decision. What could be chosen is stated by the promote concept decision. The options are judged by the goal record and the promote concept decision. What is known about each option is stated by the bet record and the project record. Who may decide is stated by the decision rights record. What follows from it is stated by the promote concept decision. It starts when the pre registration record is written or the research synthesis record is written. It reads the goal, project, bet, pre registration and research synthesis records. It is held to the decision rights record. The founder performs it. It writes the decision record and request records. It records the promote concept decision."
export const e8_2_7_6: Element = {
  id: "8.2.7.6", level: 4, parent: E8_2_7,
  pcf_id: 20704,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: PromoteConceptDecision, words: "which tried technology the business takes up" }, {
    question: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { decision: PromoteConceptDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Bet }, { record: Project }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PromoteConceptDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
    { record: Bet, place: "inside" },
    { record: PreRegistration, place: "inside" },
    { record: ResearchSynthesis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
