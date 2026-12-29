import { E8_1_5, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ItCustomerNeed } from "../../../../../records/types/it-customer-need.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20633, name: "Understand IT service requirements"
// APQC PCF 8.0, element 20633, definition: "Understand requirements related to information technology services considering enterprise-level effects and understand potential achievements in the business environment."
// Ours, printed from the slots below, name: "Understand each requirement of an IT service"
// Ours, printed from the slots below, definition: "Understand each requirement of an IT service, so that whoever makes an IT service, and whoever checks it, mean the same thing by done. What must hold is stated by the service level record. Where it comes from is stated by the service request record, the obligation record and the team plan record. What must meet it is stated by the service record. By when it must hold is stated by the obligation record and the service request record. That it holds is shown by it service performance, which activity 8.1.7.1 computes. It is changed or dropped only by the decision rights record. It starts when a service becomes active or an IT service level review falls due. It reads the service, service request, obligation, team plan and goal records. It is held to the decision rights record. The IT agent performs it. It writes the service level, it customer need, requirement and request records."
export const e8_1_5_1: Element = {
  id: "8.1.5.1", level: 4, parent: E8_1_5,
  pcf_id: 20633,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: ServiceLevel, words: "an IT service" }, {
    must_hold: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ServiceRequest }, { record: Obligation }, { record: TeamPlan }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Service }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    check: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceLevel, type: "stored", place: "inside" },
    { record: ItCustomerNeed, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
