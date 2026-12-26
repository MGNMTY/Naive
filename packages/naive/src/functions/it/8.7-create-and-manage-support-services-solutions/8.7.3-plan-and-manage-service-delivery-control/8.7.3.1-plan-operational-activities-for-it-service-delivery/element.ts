import { E8_7_3, E8_7_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, OperationsHealthComputation, OperationsPlanDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ItCalendarEntry } from "../../../../../records/types/it-calendar-entry.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";

// APQC PCF 8.0, element 20881, name: "Plan operational activities for IT service delivery"
// APQC PCF 8.0, element 20881, definition: "Planning different delivery services for operational activities within the IT function. Use service delivery systems to manage the IT service delivery services."
// Ours, printed from the slots below, name: "Make the plan for the daily running of each IT service"
// Ours, printed from the slots below, definition: "Make the plan for the daily running of each IT service, so that those who work on the daily running of each IT service reach one result by a date, and each knows their part. The result it is meant to reach is stated by the it service level record. The work that gets there is stated by the operations plan decision. Who does each part is stated by the team plan record. By when each part is done is stated by the operations plan decision. The money and hours it may use are stated by nothing, because no money or hours are set aside for running one service. What it takes for granted is stated by the configuration item record. Whether it is on course is seen from operations health, which activity 8.7.6.2 computes. It is approved only by the decision rights record. It starts when a service becomes active. It reads the service, process, configuration item and it service level records. The founder performs it. It writes the it calendar entry record. It records the operations plan decision."
export const e8_7_3_1: Element = {
  id: "8.7.3.1", level: 4, parent: E8_7_3,
  pcf_id: 20881,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Service, words: "the daily running of each IT service" }, {
    result: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    work: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no money or hours are set aside for running one service" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    progress: proposed({ computed: OperationsHealthComputation, from: E8_7_6_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: OperationsPlanDecision, type: "stored", place: "inside" }, { record: ItCalendarEntry, type: "stored", place: "inside" }],
  output_types: ["stored"],
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Process, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage the IT service delivery services", DEFINITION_CUE, 0.75, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
