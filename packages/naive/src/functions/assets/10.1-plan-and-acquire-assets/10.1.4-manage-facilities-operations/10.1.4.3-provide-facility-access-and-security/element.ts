import { E10_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AccessRight } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, NoDoorOrAlarmCodeIsEverWrittenInARecordControl, RevokeAccessDecision } from "../../../../shared/owed.ts";
import { AccessGrant } from "../../../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

// APQC PCF 8.0, element 21690, name: "Provide facility access and security"
// APQC PCF 8.0, element 21690, definition: "Ensuring safe, controlled access to organizational facilities by implementing and maintaining physical security protocols, systems, and procedures. This includes issuing and managing access credentials; monitoring entry points; coordinating visitor access; and operating security technologies such as surveillance, alarms, and access-control systems. Establish and enforce policies to protect employees, visitors, assets, and information; respond to security incidents or breaches; and routinely assess the effectiveness of security measures."
// Ours, printed from the slots below, name: "Grant and review the access rights to the places the business works from"
// Ours, printed from the slots below, definition: "Grant and review the access rights to the places the business works from, so that only those who need the places the business works from can reach it, and only while they need it. Who holds it is stated by the access grant record. What they may do is stated by the access grant record. What they need it for is stated by the people record. They prove who they are by the access grant record. It is granted only by the decision rights record. When it ends is stated by the access grant record and the revoke access decision. It starts when a person joins, someone moves, a person leaves, equipment moves or the monthly review falls due. It reads the people, access grant and lease records. It is held to the decision rights record and the rule that no record holds a door or alarm code. The assets agent performs it. It writes the access grant record. It records the revoke access decision."
export const e10_1_4_3: Element = {
  id: "10.1.4.3", level: 4, parent: E10_1_4,
  pcf_id: 21690,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("grant and review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AccessRight, { of: AccessGrant, words: "the places the business works from" }, {
    who: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
    may: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
    because: proposed({ record: People }, TEMPLATE_DRAFT),
    proved: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
    granted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    ends: proposed([{ record: AccessGrant }, { decision: RevokeAccessDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: RevokeAccessDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_1_4 },
    { ref: NoDoorOrAlarmCodeIsEverWrittenInARecordControl, source: E10_1_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
