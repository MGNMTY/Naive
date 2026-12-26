import { E8_3_8, E8_3_8_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessReviewComputation, ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { UserAccount } from "../../../../../records/types/user-account.record.ts";

// APQC PCF 8.0, element 20760, name: "Manage IT user authentication mechanisms"
// APQC PCF 8.0, element 20760, definition: "Create and manage the process to authenticate IT users from user directory based on the internal policies."
// Ours, printed from the slots below, name: "Manage the controls on signing in to company systems"
// Ours, printed from the slots below, definition: "Manage the controls on signing in to company systems, so that a mistake or a fraud in signing in to company systems is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by nothing, because the permission record has no field yet for how a person must sign in. It is performed by nothing, because sign-in runs on the Naive platform, and no record of the business names what performs it. When it runs is stated by the control record. That it ran is shown by access review, which activity 8.3.8.5 computes. What follows when it fails is stated by the incident record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people, connection and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission and user account records."
export const e8_3_8_4: Element = {
  id: "8.3.8.4", level: 4, parent: E8_3_8,
  pcf_id: 20760,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ControlTemplate, { of: Permission, words: "signing in to company systems" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ none: "the permission record has no field yet for how a person must sign in" }, TEMPLATE_DRAFT),
    by: proposed({ none: "sign-in runs on the Naive platform, and no record of the business names what performs it" }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: AccessReviewComputation, from: E8_3_8_5 }, TEMPLATE_DRAFT),
    failed: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }, { record: UserAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
