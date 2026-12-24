import { BUSINESS } from "../../../../core/element-id.ts";
import { E10, E10_1 } from "../../handles.ts";
import { E13_5_4 } from "../../../capabilities/handles.ts";
import { E8_3_7, E8_5_5, E8_7_6, E8_7_8 } from "../../../it/handles.ts";
import { E3_5_6 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssetTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_2_1, E2_3_1 } from "../../../products/handles.ts";
import { E11_4_3 } from "../../../risk-and-compliance/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { AssetsAgent, CapitalizationThresholdControl, EquipmentNamedAtIntake, PropertyStrategy, SelectedPlaceSigned, SignRenewOrGiveNoticeDecision, SpaceNamedAtIntake } from "../../../shared/owed.ts";
import { E1_3_5 } from "../../../strategy/handles.ts";
import { E4_3_1, E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PropertyOption } from "../../../../records/types/property-option.record.ts";

const LeaseNoticeDateNear = owed("lease-notice-date-near", "trigger", "a schedule with no module yet", "a lease notice date falls inside 90 days");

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
