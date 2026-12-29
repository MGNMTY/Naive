import { E8_7, E8_7_6_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ControlTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_3_3, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { ItAgent, OperationsHealthComputation, OperationsPlanDecision, ServiceBecameActive } from "../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { ItCalendarEntry } from "../../../../records/types/it-calendar-entry.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";

// APQC PCF 8.0, element 20880, name: "Plan and manage service delivery control"
// APQC PCF 8.0, element 20880, definition: "Determine and manage service delivery flow across different business functions. Understand the level of services needed by different stakeholders. Identify major service delivery touch points and criticality associated. Ensure timely communication with users."
// Ours, printed from the slots below, name: "Set and run the controls on IT service delivery"
// Ours, printed from the slots below, definition: "Set and run the controls on IT service delivery, so that a mistake or a fraud in IT service delivery is stopped, or seen soon after. The risk it holds down is stated by the configuration item record and the risk record. What it checks or limits is stated by the service level record. It is performed by the team plan record. When it runs is stated by the operations plan decision. That it ran is shown by operations health, which activity 8.7.6.2 computes. What follows when it fails is stated by the incident record. It starts when a service becomes active. It reads the service, process, configuration item and service level records. The IT agent performs it. It writes the it calendar entry record. It records the operations plan decision."
export const e8_7_3: Element = {
  id: "8.7.3", level: 3, parent: E8_7,
  pcf_id: 20880,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Service, words: "IT service delivery" }, {
    risk: proposed([{ record: ConfigurationItem }, { record: Risk }], TEMPLATE_DRAFT),
    check: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    when: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: OperationsHealthComputation, from: E8_7_6_2 }, TEMPLATE_DRAFT),
    failed: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OperationsPlanDecision, type: "stored", place: "inside" },
    { record: ItCalendarEntry, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Process, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ServiceLevel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ServiceBecameActive }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
