import { E8_4_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AccessRight } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InformationHealth, InformationHealthComputation, ItAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { SigningKey } from "../../../../../records/types/signing-key.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20783, name: "Implement and administer business information access"
// APQC PCF 8.0, element 20783, definition: "Implement and manage the process for accessing information including issues related to copyright, open source, privacy, and security."
// Ours, printed from the slots below, name: "Manage the access rights to business information"
// Ours, printed from the slots below, definition: "Manage the access rights to business information, so that only those who need business information can reach it, and only while they need it. Who holds it is stated by the permission record. What they may do is stated by the permission record. What they need it for is stated by the team plan record. They prove who they are by the signing key record. It is granted only by the delegation record and the decision rights record. When it ends is stated by the delegation record. It starts when the connection record is written. It reads the permission, venture data model, connection and policy records. The IT agent performs it. It writes the venture data model record. It computes information health."
export const e8_4_4_4: Element = {
  id: "8.4.4.4", level: 4, parent: E8_4_4,
  pcf_id: 20783,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AccessRight, { of: Permission, words: "business information" }, {
    who: proposed({ record: Permission }, TEMPLATE_DRAFT),
    may: proposed({ record: Permission }, TEMPLATE_DRAFT),
    because: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    proved: proposed({ record: SigningKey }, TEMPLATE_DRAFT),
    granted_by: proposed([{ record: Delegation }, { record: DecisionRights }], TEMPLATE_DRAFT),
    ends: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation },
    { record: VentureDataModel, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Permission, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
