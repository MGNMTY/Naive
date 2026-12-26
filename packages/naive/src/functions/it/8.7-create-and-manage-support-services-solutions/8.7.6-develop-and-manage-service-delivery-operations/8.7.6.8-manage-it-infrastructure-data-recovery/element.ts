import { E8_7_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ContinuityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { Exercise } from "../../../../../records/types/exercise.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { ItCalendarEntry } from "../../../../../records/types/it-calendar-entry.record.ts";

// APQC PCF 8.0, element 20913, name: "Manage IT infrastructure/data recovery"
// APQC PCF 8.0, element 20913, definition: "Managing resources of IT infrastructure and their recovery capacity. Manage storage, computer hardware, software, and infrastructure resources that can be stored as inventory or provided by the organization as needed. Managing backup/recovery for IT services and solutions. Use a backup system or application."
// Ours, printed from the slots below, name: "Restore the continuity of the IT infrastructure with its data"
// Ours, printed from the slots below, definition: "Restore the continuity of the IT infrastructure with its data, so that the IT infrastructure with its data keeps going, or comes back in time, when something breaks. What must not stop is stated by the continuity plan record. What could stop it is stated by the continuity plan record and the incident record. How long it may stop is stated by the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record says who may start a recovery. That it works is shown by the exercise record. It starts when a probe fails, a check fails or a job misses. It reads the incident, continuity plan and configuration item records. The IT agent performs it. It writes the incident and it calendar entry records."
export const e8_7_6_8: Element = {
  id: "8.7.6.8", level: 4, parent: E8_7_6,
  pcf_id: 20913,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("restore", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "the IT infrastructure with its data" }, {
    vital: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    threats: proposed([{ record: ContinuityPlan }, { record: Incident }], TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record says who may start a recovery" }, TEMPLATE_DRAFT),
    tested: proposed({ record: Exercise }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }, { record: ItCalendarEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Incident, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
