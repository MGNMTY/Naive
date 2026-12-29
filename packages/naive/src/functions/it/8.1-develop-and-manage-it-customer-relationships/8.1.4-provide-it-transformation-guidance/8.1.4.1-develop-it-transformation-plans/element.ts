import { E8_1_2_2, E8_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision, ItLandscape, ItLandscapeComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20624, name: "Develop IT transformation plans"
// APQC PCF 8.0, element 20624, definition: "Developing a robust plan to replace or upgrade an organization's information technology systems. Understanding the business need of IT transformation from current to an expected state for the business. Developing a strategic plan for IT operating model, governance, service delivery, and workforce transformation."
// Ours, printed from the slots below, name: "Make the plan for changing IT to meet one need"
// Ours, printed from the slots below, definition: "Make the plan for changing IT to meet one need, so that those who work on changing IT to meet one need reach one result by a date, and each knows their part. The result it is meant to reach is stated by the requirement record and the goal record. The work that gets there is stated by the IT business case decision. Who does each part is stated by the IT business case decision. By when each part is done is stated by the requirement record. The money and hours it may use are stated by the IT business case decision. What it takes for granted is stated by it landscape, which activity 8.1.2.2 computes and the IT business case decision. Whether it is on course is seen from the IT business case decision. It is approved only by the decision rights record. It starts when a requirement is raised or an opportunity is raised. It reads the requirement, it landscape, goal and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the strategic initiative and request records. It records the IT business case decision."
export const e8_1_4_1: Element = {
  id: "8.1.4.1", level: 4, parent: E8_1_4,
  pcf_id: 20624,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ItBusinessCaseDecision, words: "changing IT to meet one need" }, {
    result: proposed([{ record: Requirement }, { record: Goal }], TEMPLATE_DRAFT),
    work: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    who: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    dates: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    cost: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    assumptions: proposed([{ computed: ItLandscapeComputation, from: E8_1_2_2 }, { decision: ItBusinessCaseDecision }], TEMPLATE_DRAFT),
    progress: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItBusinessCaseDecision, type: "stored", place: "inside" },
    { record: StrategicInitiative, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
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
