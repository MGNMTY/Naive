import { E8_7_2, E8_7_5_10 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSupportModelDecision, SupportDemandComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";

// APQC PCF 8.0, element 20878, name: "Establish support service framework"
// APQC PCF 8.0, element 20878, definition: "Creating an agenda for the rules and regulations of support service that deal with providing support to users of IT services and solutions."
// Ours, printed from the slots below, name: "Establish the policy on answering a request for IT help"
// Ours, printed from the slots below, definition: "Establish the policy on answering a request for IT help, so that every case of answering a request for IT help is decided the same way, without asking each time. The rules are stated by the IT support model decision and the support policy record. Whom and what they bind is stated by the team plan record. The figures it fixes are stated by the support policy record. A departure from a rule is allowed by nothing, because an exception can be asked for only against a policy record, and the support rules are not one. A broken rule is seen from support demand, which activity 8.7.5.10 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the support policy says when it was last reviewed and not when it is next. It starts when the service record is written. It reads the support policy, team plan, service and service request records. The IT agent performs it. It writes the request record. It records the IT support model decision."
export const e8_7_2_5: Element = {
  id: "8.7.2.5", level: 4, parent: E8_7_2,
  pcf_id: 20878,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: SupportPolicy, words: "answering a request for IT help" }, {
    rules: proposed([{ decision: ItSupportModelDecision }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    binds: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    limits: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    exceptions: proposed({ none: "an exception can be asked for only against a policy record, and the support rules are not one" }, TEMPLATE_DRAFT),
    breach: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the support policy says when it was last reviewed and not when it is next" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSupportModelDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Service, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
