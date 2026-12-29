import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessEnvironment } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan, EmployeeSurveyResponse } from "../../../../shared/owed.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11147, name: "Assess cultural context"
// APQC PCF 8.0, element 11147, definition: "Evaluating the culture within the organization. Adopt a quantitative, multidimensional measurement approach of an organization's culture and the aspirations for it. Diagnose cultural activities, enhance leadership sections. Integrate cultures."
// Ours, printed from the slots below, name: "Describe the business environment in the habits and beliefs of the people a change touches"
// Ours, printed from the slots below, definition: "Describe the business environment in the habits and beliefs of the people a change touches, so that the business sees what in the habits and beliefs of the people a change touches can help or hinder its objectives, early enough to act on it. The conditions now are stated by the change plan record. Which way each condition moves is stated by nothing, because no record says which way the habits of the people are moving. What each could do to the business is stated by the change plan record. What shows that it is so is stated by the employee survey response record. What the business does about it is stated by the change plan record. When it is read again is stated by nothing, because no record says when the habits of the people are looked at again. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the people and team plan records. It is held to the decision rights record. The capabilities agent performs it. It writes the organizational change, metric, metric reading and request records."
export const e13_4_1_9: Element = {
  id: "13.4.1.9", level: 4, parent: E13_4_1,
  pcf_id: 11147,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("describe", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessEnvironment, { of: ChangePlan, words: "the habits and beliefs of the people a change touches" }, {
    conditions: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    direction: proposed({ none: "no record says which way the habits of the people are moving" }, TEMPLATE_DRAFT),
    effect: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: EmployeeSurveyResponse }, TEMPLATE_DRAFT),
    answer: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the habits of the people are looked at again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
