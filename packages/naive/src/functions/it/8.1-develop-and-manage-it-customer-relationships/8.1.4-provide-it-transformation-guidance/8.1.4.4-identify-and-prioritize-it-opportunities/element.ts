import { E8_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision, ItLandscape } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20626, name: "Identify and prioritize IT opportunities"
// APQC PCF 8.0, element 20626, definition: "Identifying IT opportunities on the basis of collection and analysis of IT customer requirements, then prioritize the identified IT opportunities on the basis of their importance."
// Ours, printed from the slots below, name: "Find and rank each idea for a better use of IT"
// Ours, printed from the slots below, definition: "Find and rank each idea for a better use of IT, so that a good idea for a better use of IT is not lost, and a weak one is dropped early. The thing itself is stated by the IT business case decision. Who had it is stated by the service request record and the requirement record. The need it would meet is stated by the requirement record. What it could be worth is stated by the goal record and the IT business case decision. The cheapest way to find out is stated by nothing, because no record says what the cheapest trial of an idea would be. Whether it is taken up, kept or dropped is stated by the IT business case decision. It starts when a requirement is raised or an opportunity is raised. It reads the requirement, it landscape, goal and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the decision record, request and ranking records. It records the IT business case decision."
export const e8_1_4_4: Element = {
  id: "8.1.4.4", level: 4, parent: E8_1_4,
  pcf_id: 20626,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("find and rank", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: ItBusinessCaseDecision, words: "a better use of IT" }, {
    what: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    from: proposed([{ record: ServiceRequest }, { record: Requirement }], TEMPLATE_DRAFT),
    need: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    worth: proposed([{ record: Goal }, { decision: ItBusinessCaseDecision }], TEMPLATE_DRAFT),
    test: proposed({ none: "no record says what the cheapest trial of an idea would be" }, TEMPLATE_DRAFT),
    fate: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItBusinessCaseDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
