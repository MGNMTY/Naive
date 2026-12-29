import { BUSINESS } from "../../../../core/element-id.ts";
import { E7_5_2, E7_6, E7_6_2, E7_7_3, E7_7_4, E7_7_7, E7_7_8 } from "../../handles.ts";
import { E8_3_8 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AccessReviewComputation, EndSponsoredWorkersRequest, HumanCapitalAgent, RevokeAccessRequestRequest, SeparationDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Departure } from "../../../../records/types/departure.record.ts";
import { EmploymentContract } from "../../../../records/types/employment-contract.record.ts";
import { LeaveOfAbsence } from "../../../../records/types/leave-of-absence.record.ts";

const FinalPayRequest = owed("final-pay", "request", "a request kind with no module yet", "final pay");
const PersonAskedToLeave = owed("person-asked-to-leave", "trigger", "a request with no module yet", "a person asks to leave");
const LeaveStarted = owed("leave-started", "trigger", "an event with no module yet", "a leave starts");
const SeparationDecided = owed("separation-decided", "trigger", "an event with no module yet", "a separation is decided");

// APQC PCF 8.0, element 10513, name: "Manage separation"
// APQC PCF 8.0, element 10513, definition: "Managing the process of employee separation, including leaves of absence, resignations, discharges, and layoffs. Inform the employee of the termination. Complete paperwork for continuation of benefits. Enter employment status change into system."
// Ours, printed from the slots below, name: "Manage the process for leaving the business or taking long leave"
// Ours, printed from the slots below, definition: "Manage the process for leaving the business or taking long leave, so that leaving the business or taking long leave comes out the same way each time, whoever does the work. What starts it is stated by the separation decision and the people record. What it takes in is stated by the people record and the employment contract record. The steps are stated by nothing, because the steps for a person who leaves are not written down yet. The rules it is held to are stated by the obligation record and the employment contract record. What comes out is stated by the people record and a final pay request that process 7.6.2 raises. Whether it goes right is seen from access review, which process 8.3.8 computes. Who answers for it is stated by the delegation record. It starts when a person asks to leave, a leave starts or a separation is decided. It reads the people, employment contract, connection, obligation and money summary records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the people, departure and leave of absence records. It records the separation decision. It raises a request to revoke access, a request to end sponsored workers and a final pay request."
export const e7_6_2: Element = {
  id: "7.6.2", level: 3, parent: E7_6,
  pcf_id: 10513,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: People, words: "leaving the business or taking long leave" }, {
    start: proposed([{ decision: SeparationDecision }, { record: People }], TEMPLATE_DRAFT),
    uses: proposed([{ record: People }, { record: EmploymentContract }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for a person who leaves are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: EmploymentContract }], TEMPLATE_DRAFT),
    result: proposed([{ record: People }, { request: FinalPayRequest, raised_by: E7_6_2 }], TEMPLATE_DRAFT),
    watched: proposed({ computed: AccessReviewComputation }, TEMPLATE_DRAFT),
    owner: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: SeparationDecision, type: "stored", place: "inside" },
    { record: RevokeAccessRequestRequest, type: "stored", place: "inside" },
    { record: EndSponsoredWorkersRequest, type: "stored", place: "inside" },
    { record: FinalPayRequest, type: "stored", place: "inside" },
    { record: Departure, type: "stored", place: "inside" },
    { record: LeaveOfAbsence, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: EmploymentContract, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: PersonAskedToLeave },
    { kind: "event", ref: LeaveStarted },
    { kind: "event", ref: SeparationDecided },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_7_3,"kind":"input"},{"to":E7_7_4,"kind":"input"},{"to":E7_7_7,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E7_5_2,"kind":"input"},{"to":E8_3_8,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
