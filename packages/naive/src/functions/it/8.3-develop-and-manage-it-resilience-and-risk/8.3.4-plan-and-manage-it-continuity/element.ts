import { E8_3 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ContinuityTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ContinuityPlanRequest, ItAgent, ItContinuityGaps, ItContinuityGapsComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { CrisisArrangement } from "../../../../records/types/crisis-arrangement.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";

const CriticalServiceChanged = owed("critical-service-changed", "trigger", "an event with no module yet", "a critical service changes");
const ContinuityReviewDue = owed("continuity-review-due", "trigger", "a schedule with no module yet", "the continuity review falls due");

// APQC PCF 8.0, element 20731, name: "Plan and manage IT continuity"
// APQC PCF 8.0, element 20731, definition: "Planning and managing the organization’s ability to recover from exposure to internal and external threats, with a focus on IT and cybersecurity. Ensure that continuity plans address cyber-specific scenarios, including ransomware attacks and other evolving threats, while maintaining uninterrupted operations of critical IT and OT services."
// Ours, printed from the slots below, name: "Plan the continuity of each IT service the business relies on"
// Ours, printed from the slots below, definition: "Plan the continuity of each IT service the business relies on, so that each IT service the business relies on keeps going, or comes back in time, when something breaks. What must not stop is stated by the service record. What could stop it is stated by the risk record. How long it may stop is stated by the service level record and the continuity plan record. How it is brought back is stated by the continuity plan record. It is set in motion by nothing, because no record names who may say that an IT recovery has begun. That it works is shown by the continuity plan record. It starts when a critical service changes or the continuity review falls due. It reads the service, service level, configuration item, continuity plan, risk and incident records. The IT agent performs it. It writes the service and crisis arrangement records. It raises a continuity plan request. It computes it continuity gaps."
export const e8_3_4: Element = {
  id: "8.3.4", level: 3, parent: E8_3,
  pcf_id: 20731,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ContinuityTemplate, { of: Service, words: "each IT service the business relies on" }, {
    vital: proposed({ record: Service }, TEMPLATE_DRAFT),
    threats: proposed({ record: Risk }, TEMPLATE_DRAFT),
    time: proposed([{ record: ServiceLevel }, { record: ContinuityPlan }], TEMPLATE_DRAFT),
    way: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record names who may say that an IT recovery has begun" }, TEMPLATE_DRAFT),
    tested: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItContinuityGaps, type: "computed", place: "inside", by: ItContinuityGapsComputation },
    { record: ContinuityPlanRequest, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: CrisisArrangement, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Incident, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CriticalServiceChanged },
    { kind: "schedule", ref: ContinuityReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
