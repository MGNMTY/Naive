// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_1, E10_1_4 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { NoDoorOrAlarmCodeIsEverWrittenInARecordControl } from "../../metamodel/owed-controls.ts";
import { RevokeAccessDecision } from "../../metamodel/owed-decisions.ts";
import { ShipEquipmentRequest } from "../../metamodel/owed-requests.ts";
import { AssetsAgent } from "../../metamodel/owed-roles.ts";
import { EquipmentMoved, MonthlyReviewDue, PersonJoined, PersonLeft, PersonMoved } from "../../metamodel/owed-triggers.ts";
import { AccessGrant } from "../../../records/types/access-grant.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10949, name: "Manage facilities operations"
// APQC PCF 8.0, element 10949, definition: "Managing all operational activities of the facility. Manage how each function/business unit works. Support the manufacturing facility to attain organizational goals."
export const e10_1_4: Element = {
  id: "10.1.4", level: 3, parent: E10_1,
  pcf_id: 10949,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10965, name: "Relocate people"
// APQC PCF 8.0, element 10965, definition: "Shifting staff or employees from one place to another place according to changes in business requirements."
export const e10_1_4_1: Element = {
  id: "10.1.4.1", level: 4, parent: E10_1_4,
  pcf_id: 10965,
  verb: { generic: hole("not derived yet"), content: proposed("relocate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FixedAsset, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([
    { kind: "event", ref: PersonMoved },
    { kind: "event", ref: PersonLeft },
    { kind: "schedule", ref: MonthlyReviewDue },
  ], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10966, name: "Relocate material and tools"
// APQC PCF 8.0, element 10966, definition: "Relocating the tools and raw materials. Shift raw or finished material and machines of company from one place to another place according to changes in business requirements."
export const e10_1_4_2: Element = {
  id: "10.1.4.2", level: 4, parent: E10_1_4,
  pcf_id: 10966,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("relocate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: ShipEquipmentRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FixedAsset, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: EquipmentMoved }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21690, name: "Provide facility access and security"
// APQC PCF 8.0, element 21690, definition: "Ensuring safe, controlled access to organizational facilities by implementing and maintaining physical security protocols, systems, and procedures. This includes issuing and managing access credentials; monitoring entry points; coordinating visitor access; and operating security technologies such as surveillance, alarms, and access-control systems. Establish and enforce policies to protect employees, visitors, assets, and information; respond to security incidents or breaches; and routinely assess the effectiveness of security measures."
export const e10_1_4_3: Element = {
  id: "10.1.4.3", level: 4, parent: E10_1_4,
  pcf_id: 21690,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
