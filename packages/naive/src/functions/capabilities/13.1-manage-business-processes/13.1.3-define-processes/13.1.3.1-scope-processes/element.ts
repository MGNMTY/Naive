import { E13_1_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, GovernanceApproachDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ElementRetirement } from "../../../../../records/types/element-retirement.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 16388, name: "Scope processes"
// APQC PCF 8.0, element 16388, definition: "Defining the extent and limits of business processes. Define the range and diversity of all the set of activities and tasks that, once completed, will accomplish an organizational goal."
// Ours, printed from the slots below, name: "Make the decision about where each process starts and ends"
// Ours, printed from the slots below, definition: "Make the decision about where each process starts and ends, so that the choice about where each process starts and ends is made once, by the one who may make it, for reasons that can be read later. The question is stated by the process record. What could be chosen is stated by nothing, because no record holds the other places a process could start or end. The options are judged by the governance approach decision. What is known about each option is stated by the process record and the element retirement record. Who may decide is stated by the decision rights record. What follows from it is stated by the process record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process and element retirement records. It is held to the governance approach record. The capabilities agent performs it. It writes the process record."
export const e13_1_3_1: Element = {
  id: "13.1.3.1", level: 4, parent: E13_1_3,
  pcf_id: 16388,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.37), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Process, words: "where each process starts and ends" }, {
    question: proposed({ record: Process }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record holds the other places a process could start or end" }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Process }, { record: ElementRetirement }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: GovernanceApproachDecision, source: E13_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
