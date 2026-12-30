import { E8_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItValueCriteriaDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 20664, name: "Prioritize IT projects"
// APQC PCF 8.0, element 20664, definition: "Listing the IT projects in the order of most important to the least. Determining which of many IT projects are most important or critical to business operations."
// Ours, printed from the slots below, name: "Make the decision about which IT projects come first"
// Ours, printed from the slots below, definition: "Make the decision about which IT projects come first, so that the choice about which IT projects come first is made once, by the one who may make it, for reasons that can be read later. The question is stated by nothing, because the order is written on the projects and no record puts it as a question. What could be chosen is stated by the project record. The options are judged by the IT value criteria decision. What is known about each option is stated by the project record. Who may decide is stated by the decision rights record. What follows from it is stated by the project record. It starts when the IT value criteria decision is taken. It reads the project and IT value criteria records. It is held to the decision rights record. The IT agent performs it. It writes the project and ranking records."
export const e8_2_2_4: Element = {
  id: "8.2.2.4", level: 4, parent: E8_2_2,
  pcf_id: 20664,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "which IT projects come first" }, {
    question: proposed({ none: "the order is written on the projects and no record puts it as a question" }, TEMPLATE_DRAFT),
    options: proposed({ record: Project }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Project }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: ItValueCriteriaDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
