import { E13_6_4 } from "../../../capabilities/handles.ts";
import { E8_6_5, E8_7, E8_7_6, E8_7_6_4, E8_7_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssetTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../../service-delivery/handles.ts";
import { ConnectionAdded, ItAgent, LicenseUsage, LicenseUsageComputation, OperationsHealthComputation, ReleaseDeployed } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../../records/types/maintenance-plan.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";

const DeviceBought = owed("device-bought", "trigger", "an event with no module yet", "a device is bought");

// APQC PCF 8.0, element 20914, name: "Manage infrastructure resource administration"
// APQC PCF 8.0, element 20914, definition: "Managing the resources required for administration of IT infrastructure. Manage the IT inventory and assets. Take care of the organization's IT resource capacity."
// Ours, printed from the slots below, name: "Manage the assets for running IT"
// Ours, printed from the slots below, definition: "Manage the assets for running IT, so that the business gets the use of what it owns for running IT, for longer than it cost to have. What it is, and where, is stated by the configuration item record. What it is used for is stated by the configuration item record. What it cost, and what it is worth now, is stated by the fixed asset record. Its fitness is stated by operations health, which activity 8.7.6.4 computes. It is kept fit by the maintenance plan record. Who answers for it is stated by the configuration item record. When and how it is let go is stated by the fixed asset record. It starts when a release is deployed, a device is bought or a connection is added. It reads the fixed asset, spend register, obligation, software release and connection records. The IT agent performs it. It writes the configuration item record. It computes license usage."
export const e8_7_7: Element = {
  id: "8.7.7", level: 3, parent: E8_7,
  pcf_id: 20914,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssetTemplate, { of: ConfigurationItem, words: "running IT" }, {
    what: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    use: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    worth: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    condition: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    keeper: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    end: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ConfigurationItem, type: "stored", place: "inside" },
    { record: LicenseUsage, type: "computed", place: "inside", by: LicenseUsageComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: FixedAsset, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ReleaseDeployed },
    { kind: "event", ref: DeviceBought },
    { kind: "event", ref: ConnectionAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"},{"to":E8_7_6,"kind":"mechanism"},{"to":E8_7_8,"kind":"mechanism"},{"to":E13_6_4,"kind":"mechanism"},{"to":E5_3_4,"kind":"mechanism"},{"to":E8_6_5,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
