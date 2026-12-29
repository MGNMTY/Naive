import { E8_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision, TransformationRoadmapDocument } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";

// APQC PCF 8.0, element 20631, name: "Develop transformation roadmap"
// APQC PCF 8.0, element 20631, definition: "Creating a blueprint for execution of IT transformation from the existing state to the planned organizational structure based on the value proposition and projected business growth."
// Ours, printed from the slots below, name: "Draw up the schedule for the changes to IT that were approved"
// Ours, printed from the slots below, definition: "Draw up the schedule for the changes to IT that were approved, so that everyone and everything the changes to IT that were approved needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the IT business case decision and the project record. When each item starts and ends is stated by the project record. Who and what each item needs is stated by the project record. What must come before what is stated by the transformation roadmap record. What gives way when two collide is stated by nothing, because no record says which change waits when two need the same people or money. An item is moved only by the decision rights record. It starts when the IT business case decision is taken, the project record is written or the decision record record is written. It reads the IT business case, project, strategic initiative, decision record and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the strategic initiative record. It compiles transformation roadmap."
export const e8_1_4_9: Element = {
  id: "8.1.4.9", level: 4, parent: E8_1_4,
  pcf_id: 20631,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Project, words: "the changes to IT that were approved" }, {
    items: proposed([{ decision: ItBusinessCaseDecision }, { record: Project }], TEMPLATE_DRAFT),
    times: proposed({ record: Project }, TEMPLATE_DRAFT),
    uses: proposed({ record: Project }, TEMPLATE_DRAFT),
    order: proposed({ record: TransformationRoadmapDocument }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which change waits when two need the same people or money" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TransformationRoadmapDocument, type: "compiled", place: "inside" },
    { record: StrategicInitiative, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItBusinessCaseDecision, place: "inside" },
    { record: Project, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
