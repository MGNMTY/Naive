import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_3 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AccessRight } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AccessReview, AccessReviewComputation, ItAgent, PersonJoined, PersonLeft, QuarterlyReviewDue } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { SigningKey } from "../../../../records/types/signing-key.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { UserAccount } from "../../../../records/types/user-account.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { PenetrationTest } from "../../../../records/types/penetration-test.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";

const PersonChanged = owed("person-changed", "trigger", "an event with no module yet", "a person changes");
const RoleAdded = owed("role-added", "trigger", "an event with no module yet", "a role is added");
const RoleChanged = owed("role-changed", "trigger", "an event with no module yet", "a role changes");
const RoleRemoved = owed("role-removed", "trigger", "an event with no module yet", "a role is removed");
const AccessRequested = owed("access-requested", "trigger", "a request with no module yet", "a service request asks for access");

// APQC PCF 8.0, element 20756, name: "Manage IT user identity and authorization"
// APQC PCF 8.0, element 20756, definition: "The process of identifying, authenticating, and authorizing IT users to have access to applications, systems, IT components, or networks by associating user rights and restrictions with established identities."
// Ours, printed from the slots below, name: "Manage the access rights to each company system"
// Ours, printed from the slots below, definition: "Manage the access rights to each company system, so that only those who need each company system can reach it, and only while they need it. Who holds it is stated by the permission record and the people record. What they may do is stated by the permission record. What they need it for is stated by the team plan record. They prove who they are by the signing key record. It is granted only by the delegation record and the decision rights record. When it ends is stated by the delegation record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people, team plan, connection, service request, configuration item and policy records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission, incident, user account, request and penetration test records. It computes access review."
export const e8_3_8: Element = {
  id: "8.3.8", level: 3, parent: E8_3,
  pcf_id: 20756,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AccessRight, { of: Permission, words: "each company system" }, {
    who: proposed([{ record: Permission }, { record: People }], TEMPLATE_DRAFT),
    may: proposed({ record: Permission }, TEMPLATE_DRAFT),
    because: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    proved: proposed({ record: SigningKey }, TEMPLATE_DRAFT),
    granted_by: proposed([{ record: Delegation }, { record: DecisionRights }], TEMPLATE_DRAFT),
    ends: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Permission, type: "stored", place: "inside" },
    { record: Incident, type: "stored", place: "inside" },
    { record: AccessReview, type: "computed", place: "inside", by: AccessReviewComputation },
    { record: UserAccount, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: PenetrationTest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PersonJoined },
    { kind: "event", ref: PersonChanged },
    { kind: "event", ref: PersonLeft },
    { kind: "event", ref: RoleAdded },
    { kind: "event", ref: RoleChanged },
    { kind: "event", ref: RoleRemoved },
    { kind: "request", ref: AccessRequested },
    { kind: "schedule", ref: QuarterlyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to have access to applications , systems , IT components , or networks by associating user rights and restrictions with established identities", DEFINITION_CUE, 0.79),
  arrows: derived(readersOfWhatItWrites),
};
