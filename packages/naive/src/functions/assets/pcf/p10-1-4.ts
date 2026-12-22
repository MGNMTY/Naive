// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_1, E10_1_4, E10_1_4_2 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AccessRight, ChangeTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { AccessGrant } from "../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const NoDoorOrAlarmCodeIsEverWrittenInARecordControl = owed("no-door-or-alarm-code-is-ever-written-in-a-record", "control", "a rule the function views name, with no module yet", "rule that no record holds a door or alarm code");
const RevokeAccessDecision = owed("revoke-access", "decision", "a decision kind with no module yet", "revoke access");
const ShipEquipmentRequest = owed("ship-equipment", "request", "a request kind with no module yet", "ship equipment");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EquipmentMoved = owed("equipment-moved", "trigger", "an event with no module yet", "equipment moves");
const MonthlyReviewDue = owed("monthly-review-due", "trigger", "a schedule with no module yet", "the monthly review falls due");
const PersonJoined = owed("person-joined", "trigger", "an event with no module yet", "a person joins");
const PersonLeft = owed("person-left", "trigger", "an event with no module yet", "a person leaves");
const PersonMoved = owed("person-moved", "trigger", "an event with no module yet", "someone moves");

// APQC PCF 8.0, element 10949, name: "Manage facilities operations"
// APQC PCF 8.0, element 10949, definition: "Managing all operational activities of the facility. Manage how each function/business unit works. Support the manufacturing facility to attain organizational goals."
// Ours, printed from the slots below, name: "Run the process for moving people and things between places, and letting people in"
// Ours, printed from the slots below, definition: "Run the process for moving people and things between places, and letting people in, so that moving people and things between places, and letting people in comes out the same way each time, whoever does the work. What starts it is stated by the people record. What it takes in is stated by the people record, the fixed asset record and the lease record. The steps are stated by nothing, because no record writes the steps down. The rules it is held to are stated by the decision rights record. What comes out is stated by the fixed asset record and the access grant record. Whether it goes right is seen from the fixed asset record and the access grant record. Who answers for it is stated by the decision rights record. It starts when a person joins, someone moves, a person leaves, equipment moves or the monthly review falls due. It reads the people, fixed asset, lease and access grant records. It is held to the decision rights record and the rule that no record holds a door or alarm code. The assets agent performs it. It writes the access grant and fixed asset records. It records the revoke access decision. It raises a request to ship equipment."
export const e10_1_4: Element = {
  id: "10.1.4", level: 3, parent: E10_1,
  pcf_id: 10949,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: FixedAsset, words: "moving people and things between places, and letting people in" }, {
    start: proposed({ record: People }, TEMPLATE_DRAFT),
    uses: proposed([{ record: People }, { record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record writes the steps down" }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed([{ record: FixedAsset }, { record: AccessGrant }], TEMPLATE_DRAFT),
    watched: proposed([{ record: FixedAsset }, { record: AccessGrant }], TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AccessGrant, type: "stored", place: "inside" },
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: ShipEquipmentRequest, type: "stored", place: "inside" },
    { record: RevokeAccessDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: AccessGrant, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: NoDoorOrAlarmCodeIsEverWrittenInARecordControl, source: E10 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PersonJoined },
    { kind: "event", ref: PersonMoved },
    { kind: "event", ref: PersonLeft },
    { kind: "event", ref: EquipmentMoved },
    { kind: "schedule", ref: MonthlyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10965, name: "Relocate people"
// APQC PCF 8.0, element 10965, definition: "Shifting staff or employees from one place to another place according to changes in business requirements."
// Ours, printed from the slots below, name: "Make each change to where a person works and which items they hold"
// Ours, printed from the slots below, definition: "Make each change to where a person works and which items they hold, so that where a person works and which items they hold is altered on purpose, and what depended on the old way still works. What is altered is stated by the fixed asset record. Why it is made is stated by the people record. Whom and what it touches is stated by the fixed asset record and the access grant record. What could go wrong is stated by nothing, because no record says what could go wrong when a person moves. How it is undone is stated by nothing, because the register says where an item is now, and not where it was before. It is approved only by the decision rights record. That it took hold is shown by the fixed asset record. It starts when someone moves, a person leaves or the monthly review falls due. It reads the people and fixed asset records. It is held to the decision rights record and the rule that no record holds a door or alarm code. The assets agent performs it. It writes the fixed asset record."
export const e10_1_4_1: Element = {
  id: "10.1.4.1", level: 4, parent: E10_1_4,
  pcf_id: 10965,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: People, words: "where a person works and which items they hold" }, {
    from_to: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    reason: proposed({ record: People }, TEMPLATE_DRAFT),
    touches: proposed([{ record: FixedAsset }, { record: AccessGrant }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a person moves" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the register says where an item is now, and not where it was before" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FixedAsset, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([
    { kind: "event", ref: PersonMoved },
    { kind: "event", ref: PersonLeft },
    { kind: "schedule", ref: MonthlyReviewDue },
  ], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10966, name: "Relocate material and tools"
// APQC PCF 8.0, element 10966, definition: "Relocating the tools and raw materials. Shift raw or finished material and machines of company from one place to another place according to changes in business requirements."
// Ours, printed from the slots below, name: "Make each change to where equipment and materials are kept"
// Ours, printed from the slots below, definition: "Make each change to where equipment and materials are kept, so that where equipment and materials are kept is altered on purpose, and what depended on the old way still works. What is altered is stated by the fixed asset record. Why it is made is stated by nothing, because the register says where an item is, and not why it was moved. Whom and what it touches is stated by the fixed asset record and a request to ship equipment that activity 10.1.4.2 raises. What could go wrong is stated by nothing, because no record says what could go wrong when an item moves. How it is undone is stated by nothing, because the register says where an item is now, and not where it was before. It is approved only by the decision rights record. That it took hold is shown by the fixed asset record. It starts when equipment moves. It reads the fixed asset record. It is held to the decision rights record and the rule that no record holds a door or alarm code. The assets agent performs it. It writes the fixed asset record. It raises a request to ship equipment."
export const e10_1_4_2: Element = {
  id: "10.1.4.2", level: 4, parent: E10_1_4,
  pcf_id: 10966,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: FixedAsset, words: "where equipment and materials are kept" }, {
    from_to: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    reason: proposed({ none: "the register says where an item is, and not why it was moved" }, TEMPLATE_DRAFT),
    touches: proposed([{ record: FixedAsset }, { request: ShipEquipmentRequest, raised_by: E10_1_4_2 }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when an item moves" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the register says where an item is now, and not where it was before" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: ShipEquipmentRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FixedAsset, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: EquipmentMoved }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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
