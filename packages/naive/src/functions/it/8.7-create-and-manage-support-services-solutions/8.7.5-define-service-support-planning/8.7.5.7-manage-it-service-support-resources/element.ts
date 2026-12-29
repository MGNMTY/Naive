import { E8_7_5, E8_7_5_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EscalationDecision, ItAgent, SupportDemand, SupportDemandComputation } from "../../../../shared/owed.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ShiftSchedule } from "../../../../../records/types/shift-schedule.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20901, name: "Manage IT service support resources"
// APQC PCF 8.0, element 20901, definition: "Managing resources required for administration of IT service support. Establish sources that will make use of e-mail, live support software online, or a tool where users can log a call or incident in order to retrieve IT support."
// Ours, printed from the slots below, name: "Assign the resources for answering each day's requests for IT support"
// Ours, printed from the slots below, definition: "Assign the resources for answering each day's requests for IT support, so that the work of answering each day's requests for IT support is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by support demand, which activity 8.7.5.7 computes. What is there is stated by the team plan record. When it is needed is stated by the support policy record. Where it comes from is stated by the team plan record and the supplier record. What it costs is stated by the spend register record. What happens when there is not enough is stated by the escalation decision. It starts when a period ends or a support case could have run long since the last run. It reads the support demand, team plan, service, people and service request records. The IT agent performs it. It writes the shift schedule, service and request records. It computes support demand."
export const e8_7_5_7: Element = {
  id: "8.7.5.7", level: 4, parent: E8_7_5,
  pcf_id: 20901,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("assign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: TeamPlan, words: "answering each day's requests for IT support" }, {
    what: proposed({ computed: SupportDemandComputation, from: E8_7_5_7 }, TEMPLATE_DRAFT),
    have: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    from: proposed([{ record: TeamPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    short: proposed({ decision: EscalationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportDemand, type: "computed", place: "inside", by: SupportDemandComputation },
    { record: ShiftSchedule, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportDemand, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Service, place: "inside" },
    { record: People, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
