import { E10_1_3 } from "../../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalizationThresholdControl, EquipmentNamedAtIntake, Founder, SelectedPlaceSigned, SignRenewOrGiveNoticeDecision, SpaceNamedAtIntake } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../../../records/types/maintenance-plan.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PropertyOption } from "../../../../../records/types/property-option.record.ts";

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
