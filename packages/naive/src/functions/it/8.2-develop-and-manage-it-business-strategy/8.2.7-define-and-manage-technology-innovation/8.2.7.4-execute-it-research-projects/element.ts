import { E8_2_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, PromoteConceptDecision } from "../../../../shared/owed.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { PreRegistration } from "../../../../../records/types/pre-registration.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20703, name: "Execute IT research projects"
// APQC PCF 8.0, element 20703, definition: "Implement information technology research projects that focus on meeting the goals of the organization's IT services and capabilities."
// Ours, printed from the slots below, name: "Run the project for trying out one new technology"
// Ours, printed from the slots below, definition: "Run the project for trying out one new technology, so that trying out one new technology is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record. What could stop it is stated by the bet record. The result is accepted only by the decision rights record. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the project, bet and policy records. It is held to the decision rights record. The IT agent performs it. It writes the pre registration and configuration item records. It records the promote concept decision."
export const e8_2_7_4: Element = {
  id: "8.2.7.4", level: 4, parent: E8_2_7,
  pcf_id: 20703,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "trying out one new technology" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ record: Bet }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PromoteConceptDecision, type: "stored", place: "inside" },
    { record: PreRegistration, type: "stored", place: "inside" },
    { record: ConfigurationItem, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
