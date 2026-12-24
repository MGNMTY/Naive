import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_1 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { AssetsAgent, EquipmentMoved, MonthlyReviewDue, NoDoorOrAlarmCodeIsEverWrittenInARecordControl, PersonJoined, PersonLeft, PersonMoved, RevokeAccessDecision, ShipEquipmentRequest } from "../../../shared/owed.ts";
import { AccessGrant } from "../../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { People } from "../../../../records/types/people.record.ts";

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
