import { E8_7_2, E8_7_5_10 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItSupportModelDecision, SupportDemandComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";

// APQC PCF 8.0, element 20876, name: "Create and maintain IT support model"
// APQC PCF 8.0, element 20876, definition: "Design and maintaining an IT support model that defines the processes and procedures needed to support users of IT services and solutions."
// Ours, printed from the slots below, name: "Create and maintain the design of the IT help desk"
// Ours, printed from the slots below, definition: "Create and maintain the design of the IT help desk, so that whoever makes the IT help desk knows what to make, and it does what it is for once made. What it must do is stated by the support policy record. Its parts, and how they fit, are stated by the IT support model decision. How it behaves in use is stated by the IT support model decision. What it must stay within is stated by the team plan record and the support policy record. Why this was chosen is stated by the IT support model decision. That it works is shown by support demand, which activity 8.7.5.10 computes. It is approved only by the decision rights record. It starts when the first service request is made or support load crosses a line. It reads the service, support policy, support case, team plan, process and service request records. The founder performs it. It writes the request and service records. It records the IT support model decision."
export const e8_7_2_3: Element = {
  id: "8.7.2.3", level: 4, parent: E8_7_2,
  pcf_id: 20876,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("create and maintain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: SupportPolicy, words: "the IT help desk" }, {
    does: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    made_of: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    behaves: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    limits: proposed([{ record: TeamPlan }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    why: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSupportModelDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
