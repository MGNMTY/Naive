import { E8_7_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ContinuityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { Exercise } from "../../../../../records/types/exercise.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SystemTest } from "../../../../../records/types/system-test.record.ts";

// APQC PCF 8.0, element 20928, name: "Execute IT continuity and recovery action"
// APQC PCF 8.0, element 20928, definition: "Successfully implement preventive measures to manage IT risk of exposure to internal and external threats. Integrating the disciplines of Emergency Response, Crisis Management, Disaster Recovery (technology continuity) and Business Continuity for IT."
// Ours, printed from the slots below, name: "Restore the continuity of each IT service people depend on"
// Ours, printed from the slots below, definition: "Restore the continuity of each IT service people depend on, so that each IT service people depend on keeps going, or comes back in time, when something breaks. What must not stop is stated by the service record. What could stop it is stated by the incident record. How long it may stop is stated by the continuity plan record. How it is brought back is stated by the continuity plan record and the incident record. It is set in motion by nothing, because no record says who may start a recovery. That it works is shown by the exercise record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the incident, service and connection records. The IT agent performs it. It writes the incident and system test records."
export const e8_7_8_6: Element = {
  id: "8.7.8.6", level: 4, parent: E8_7_8,
  pcf_id: 20928,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("restore", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "each IT service people depend on" }, {
    vital: proposed({ record: Service }, TEMPLATE_DRAFT),
    threats: proposed({ record: Incident }, TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed([{ record: ContinuityPlan }, { record: Incident }], TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record says who may start a recovery" }, TEMPLATE_DRAFT),
    tested: proposed({ record: Exercise }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }, { record: SystemTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Incident, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
