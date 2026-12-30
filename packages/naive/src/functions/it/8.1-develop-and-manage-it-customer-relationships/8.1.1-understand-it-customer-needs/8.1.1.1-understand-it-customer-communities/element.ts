import { E8_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, RelationshipMechanismDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../../records/types/employee-communication.record.ts";
import { OrgUnit } from "../../../../../records/types/org-unit.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ItCustomerNeed } from "../../../../../records/types/it-customer-need.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";

// APQC PCF 8.0, element 20610, name: "Understand IT customer communities"
// APQC PCF 8.0, element 20610, definition: "Interacting with IT customers to understand the IT needs through a collaborative community through involvement, connection, and informed communication."
// Ours, printed from the slots below, name: "Work out the classification of IT users"
// Ours, printed from the slots below, definition: "Work out the classification of IT users, so that two people put the same IT users in the same group. The groups are stated by the service record. Which group is part of which is stated by the org unit record. What puts a thing in a group is stated by the service record and the team plan record. Who relies on it is stated by the relationship mechanism decision and the service level record. It is changed only by the decision rights record. It starts when the intake of a new business is finished, a person joins, a person leaves, an agent role joins or an agent role leaves. It reads the people, team plan and connection records. It is held to the venture phase record. The IT agent performs it. It writes the service, it customer need and employee communication records."
export const e8_1_1_1: Element = {
  id: "8.1.1.1", level: 4, parent: E8_1_1,
  pcf_id: 20610,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.39), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Service, words: "IT users" }, {
    groups: proposed({ record: Service }, TEMPLATE_DRAFT),
    order: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    test: proposed([{ record: Service }, { record: TeamPlan }], TEMPLATE_DRAFT),
    used_by: proposed([{ decision: RelationshipMechanismDecision }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: Service, type: "stored", place: "inside" }, { record: ItCustomerNeed, type: "stored", place: "inside" }, { record: EmployeeCommunication, type: "stored", place: "inside" }],
  output_types: ["stored"],
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
