import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_4 } from "../../../capabilities/handles.ts";
import { E9_8_2 } from "../../../finance/handles.ts";
import { E8_3, E8_3_5_4, E8_3_8, E8_6_5 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../products/handles.ts";
import { E5_3_3 } from "../../../service-delivery/handles.ts";
import { ConnectionAdded, DataProtectionGovernanceDecision, ItAgent, ItSecurityReview, ItSecurityReviewComputation, ObligationAdded } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AccessGrant } from "../../../../records/types/access-grant.record.ts";
import { ActivityAssignments } from "../../../../records/types/activity-assignments.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SecurityAlert } from "../../../../records/types/security-alert.record.ts";
import { People } from "../../../../records/types/people.record.ts";

const ItSecurityReviewDue = owed("it-security-review-due", "trigger", "a schedule with no module yet", "the IT security review falls due");

// APQC PCF 8.0, element 20735, name: "Develop and manage IT security, privacy, and data protection"
// APQC PCF 8.0, element 20735, definition: "Creating and deploying an architecture for securing and ensuring the privacy of data flows throughout the organization. Develop and implement protocols and policies to protect IT and OT environments, aligned with global standards. Incorporate modern security paradigms, such as Zero Trust Architecture, to ensure the safe use of IT services and solutions."
// Ours, printed from the slots below, name: "Run the program for keeping company data secure and private"
// Ours, printed from the slots below, definition: "Run the program for keeping company data secure and private, so that the separate work on keeping company data secure and private adds up to one lasting benefit. The benefit it serves is stated by the data protection governance decision. The work it holds together is stated by the policy record and the control record. Who takes part is stated by the activity assignments record. The rules it runs by are stated by the policy record and the obligation record. The money it may use is stated by the budget record. Whether the benefit comes is seen from it security review, which activity 8.3.5.4 computes. It is changed or ended only by the decision rights record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the obligation, policy, control, access grant, permission, connection, configuration item and people records. It is held to the decision rights record. The IT agent performs it. It writes the policy, decision record, decision rights, request, configuration item and security alert records. It records the data protection governance decision. It computes it security review."
export const e8_3_5: Element = {
  id: "8.3.5", level: 3, parent: E8_3,
  pcf_id: 20735,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Policy, words: "keeping company data secure and private" }, {
    benefit: proposed({ decision: DataProtectionGovernanceDecision }, TEMPLATE_DRAFT),
    work: proposed([{ record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    members: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Obligation }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation },
    { record: DataProtectionGovernanceDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: SecurityAlert, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: ConnectionAdded },
    { kind: "schedule", ref: ItSecurityReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the safe use of IT services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E8_3_8,"kind":"control"},{"to":E9_8_2,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E13_6_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
