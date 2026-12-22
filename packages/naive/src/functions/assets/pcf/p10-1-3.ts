// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_1, E10_1_3 } from "./handles.ts";
import { E13_5_4 } from "../../capabilities/pcf/handles.ts";
import { E8_3_7, E8_5_5, E8_7_6, E8_7_8 } from "../../it/pcf/handles.ts";
import { E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_2_1, E2_3_1 } from "../../products/pcf/handles.ts";
import { E11_4_3 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_3_1, E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssetTemplate, ChangeTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PropertyOption } from "../../../records/types/property-option.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapitalizationThresholdControl = owed("capitalization-threshold", "control", "a rule the function views name, with no module yet", "capitalization threshold");
const SignRenewOrGiveNoticeDecision = owed("sign-renew-or-give-notice", "decision", "a decision kind with no module yet", "sign, renew or give notice");
const PropertyStrategy = owed("property-strategy", "record-type", "the function views name it; its schema is not built");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EquipmentNamedAtIntake = owed("equipment-named-at-intake", "trigger", "an event with no module yet", "intake names equipment");
const LeaseNoticeDateNear = owed("lease-notice-date-near", "trigger", "a schedule with no module yet", "a lease notice date falls inside 90 days");
const SelectedPlaceSigned = owed("selected-place-signed", "trigger", "an event with no module yet", "the founder signs for the selected place");
const SpaceNamedAtIntake = owed("space-named-at-intake", "trigger", "an event with no module yet", "intake names a space");

// APQC PCF 8.0, element 10944, name: "Provide workspace and facilities"
// APQC PCF 8.0, element 10944, definition: "Managing the provision of the workspace and its assets. Arrange an office space with all assets (tables, chairs, computers, admin staff, etc.) according to requirements."
// Ours, printed from the slots below, name: "Provide the assets for a place in use, from its lease to its furniture"
// Ours, printed from the slots below, definition: "Provide the assets for a place in use, from its lease to its furniture, so that the business gets the use of what it owns for a place in use, from its lease to its furniture, for longer than it cost to have. What it is, and where, is stated by the lease record and the fixed asset record. What it is used for is stated by the property strategy record. What it cost, and what it is worth now, is stated by the lease record and the fixed asset record. Its fitness is stated by the fixed asset record. It is kept fit by the maintenance plan record. Who answers for it is stated by the fixed asset record. When and how it is let go is stated by the lease record and the sign, renew or give notice decision. It starts when the founder signs for the selected place, intake names a space, intake names equipment or a lease notice date falls inside 90 days. It reads the property option, lease, fixed asset and people records. It is held to the decision rights and capitalization threshold records. The assets agent performs it. It writes the lease and fixed asset records. It records the sign, renew or give notice decision."
export const e10_1_3: Element = {
  id: "10.1.3", level: 3, parent: E10_1,
  pcf_id: 10944,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AssetTemplate, { of: Lease, words: "a place in use, from its lease to its furniture" }, {
    what: proposed([{ record: Lease }, { record: FixedAsset }], TEMPLATE_DRAFT),
    use: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    worth: proposed([{ record: Lease }, { record: FixedAsset }], TEMPLATE_DRAFT),
    condition: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    keeper: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    end: proposed([{ record: Lease }, { decision: SignRenewOrGiveNoticeDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Lease, type: "stored", place: "inside" },
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: SignRenewOrGiveNoticeDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: PropertyOption, place: "inside" },
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: CapitalizationThresholdControl, source: E10 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SelectedPlaceSigned },
    { kind: "event", ref: SpaceNamedAtIntake },
    { kind: "event", ref: EquipmentNamedAtIntake },
    { kind: "schedule", ref: LeaseNoticeDateNear },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_3_5,"kind":"mechanism"},{"to":E2_3_1,"kind":"mechanism"},{"to":E4_3_2,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_5_5,"kind":"mechanism"},{"to":E2_2_1,"kind":"mechanism"},{"to":E3_5_6,"kind":"mechanism"},{"to":E4_3_1,"kind":"mechanism"},{"to":E5_3_2,"kind":"mechanism"},{"to":E8_3_7,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E11_4_3,"kind":"mechanism"},{"to":E13_5_4,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 10963, name: "Acquire workspace and facilities"
// APQC PCF 8.0, element 10963, definition: "Attaining the office space with all assets (tables, chairs, computers, admin staff, etc.) according to requirements."
// Ours, printed from the slots below, name: "Acquire the assets for a newly taken place"
// Ours, printed from the slots below, definition: "Acquire the assets for a newly taken place, so that the business gets the use of what it owns for a newly taken place, for longer than it cost to have. What it is, and where, is stated by the lease record and the fixed asset record. What it is used for is stated by the property option record. What it cost, and what it is worth now, is stated by the lease record and the fixed asset record. Its fitness is stated by the fixed asset record. It is kept fit by the maintenance plan record. Who answers for it is stated by the fixed asset record. When and how it is let go is stated by the lease record and the fixed asset record. It starts when the founder signs for the selected place, intake names a space or intake names equipment. It reads the property option, lease, fixed asset and people records. It is held to the decision rights and capitalization threshold records. The founder performs it. It writes the fixed asset and lease records. It records the sign, renew or give notice decision."
export const e10_1_3_1: Element = {
  id: "10.1.3.1", level: 4, parent: E10_1_3,
  pcf_id: 10963,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("acquire", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AssetTemplate, { of: FixedAsset, words: "a newly taken place" }, {
    what: proposed([{ record: Lease }, { record: FixedAsset }], TEMPLATE_DRAFT),
    use: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    worth: proposed([{ record: Lease }, { record: FixedAsset }], TEMPLATE_DRAFT),
    condition: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    keeper: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    end: proposed([{ record: Lease }, { record: FixedAsset }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FixedAsset, type: "stored", place: "inside" },
    { record: Lease, type: "stored", place: "inside" },
    { record: SignRenewOrGiveNoticeDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyOption, place: "inside" },
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E10_1_3 },
    { ref: CapitalizationThresholdControl, source: E10_1_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([
    { kind: "event", ref: SelectedPlaceSigned },
    { kind: "event", ref: SpaceNamedAtIntake },
    { kind: "event", ref: EquipmentNamedAtIntake },
  ], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10964, name: "Change fit/form/function of workspace and facilities"
// APQC PCF 8.0, element 10964, definition: "Modifying the formation of the workspace and its assets. Make necessary changes in an office space with all assets (tables, chairs, computers, admin staff, interior designing, etc.) according to requirements."
// Ours, printed from the slots below, name: "Make each change to a place already in use and the terms it is held on"
// Ours, printed from the slots below, definition: "Make each change to a place already in use and the terms it is held on, so that a place already in use and the terms it is held on is altered on purpose, and what depended on the old way still works. What is altered is stated by the lease record. Why it is made is stated by the people record. Whom and what it touches is stated by the people record and the lease record. What could go wrong is stated by the lease record. How it is undone is stated by the lease record. It is approved only by the decision rights record. That it took hold is shown by the lease record. It starts when the founder signs for the selected place, intake names a space, intake names equipment or a lease notice date falls inside 90 days. It reads the lease and people records. It is held to the decision rights record. The founder performs it. It writes the lease record. It records the sign, renew or give notice decision."
export const e10_1_3_2: Element = {
  id: "10.1.3.2", level: 4, parent: E10_1_3,
  pcf_id: 10964,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Lease, words: "a place already in use and the terms it is held on" }, {
    from_to: proposed({ record: Lease }, TEMPLATE_DRAFT),
    reason: proposed({ record: People }, TEMPLATE_DRAFT),
    touches: proposed([{ record: People }, { record: Lease }], TEMPLATE_DRAFT),
    risk: proposed({ record: Lease }, TEMPLATE_DRAFT),
    back: proposed({ record: Lease }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Lease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Lease, type: "stored", place: "inside" },
    { record: SignRenewOrGiveNoticeDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
