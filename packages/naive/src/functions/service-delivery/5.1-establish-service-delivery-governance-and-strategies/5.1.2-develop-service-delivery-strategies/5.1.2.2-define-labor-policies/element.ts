import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_2 } from "../../../handles.ts";
import { ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";

// APQC PCF 8.0, element 20034, name: "Define labor policies"
// APQC PCF 8.0, element 20034, definition: "Outlining labor policies for resources and ensuring that those policies meet the needs of the organization, the customer, and government regulations."
// Ours, printed from the slots below, name: "Define the policy on the hours and working conditions of people who deliver services"
// Ours, printed from the slots below, definition: "Define the policy on the hours and working conditions of people who deliver services, so that every case of the hours and working conditions of people who deliver services is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the timesheet record and the shift schedule record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the people and team plan records. It is held to the values record. The service delivery agent performs it. It writes the policy record."
export const e5_1_2_2: Element = {
  id: "5.1.2.2", level: 4, parent: E5_1_2,
  pcf_id: 20034,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: People, words: "the hours and working conditions of people who deliver services" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: Timesheet }, { record: ShiftSchedule }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Values, source: E5_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
