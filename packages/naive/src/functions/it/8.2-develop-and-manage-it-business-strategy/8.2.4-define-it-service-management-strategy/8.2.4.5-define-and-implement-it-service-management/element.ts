import { E8_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ServiceManagementStrategyDecision, VenturePhaseControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20679, name: "Define and implement IT service management"
// APQC PCF 8.0, element 20679, definition: "Defining and implementing activities involved in designing, creating, delivering, supporting, and managing the lifecycle of information technology services within an organization."
// Ours, printed from the slots below, name: "Make the decision about which IT processes the business runs and which it leaves off"
// Ours, printed from the slots below, definition: "Make the decision about which IT processes the business runs and which it leaves off, so that the choice about which IT processes the business runs and which it leaves off is made once, by the one who may make it, for reasons that can be read later. The question is stated by the service management strategy decision. What could be chosen is stated by the process record. The options are judged by the goal record. What is known about each option is stated by the process record and the service record. Who may decide is stated by the decision rights record. What follows from it is stated by the service management strategy decision and the process record. It starts when the service record is written or the goal record is written. It reads the process, service and goal records. It is held to the decision rights and venture phase records. The founder performs it. It writes the project and request records. It records the service management strategy decision."
export const e8_2_4_5: Element = {
  id: "8.2.4.5", level: 4, parent: E8_2_4,
  pcf_id: 20679,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ServiceManagementStrategyDecision, words: "which IT processes the business runs and which it leaves off" }, {
    question: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Process }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Process }, { record: Service }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: ServiceManagementStrategyDecision }, { record: Process }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceManagementStrategyDecision, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_2_4 },
    { ref: VenturePhaseControl, source: E8_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
