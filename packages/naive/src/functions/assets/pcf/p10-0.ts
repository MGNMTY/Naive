// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { AssetTemplate } from "../../metamodel/head-nouns.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const AssetDispositionDecision = owed("asset-disposition", "decision", "a decision kind with no module yet", "asset disposition");
const CapitalPlan = owed("capital-plan", "record-type", "the function views name it; its schema is not built");
const PropertyStrategy = owed("property-strategy", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 19207, name: "Acquire, Construct, and Manage Assets"
// APQC PCF 8.0, element 19207, definition: "Relating to the design, construction, acquisition, and management of both productive and non- productive assets."
// Ours, printed from the slots below, name: "Manage the assets for the work of the business"
// Ours, printed from the slots below, definition: "Manage the assets for the work of the business, so that the business gets the use of what it owns for the work of the business, for longer than it cost to have. What it is, and where, is stated by the fixed asset record and the lease record. What it is used for is stated by the property strategy record and the capital plan record. What it cost, and what it is worth now, is stated by the fixed asset record and the lease record. Its fitness is stated by the work order record. It is kept fit by the maintenance plan record. Who answers for it is stated by the fixed asset record. When and how it is let go is stated by the asset disposition decision and the fixed asset record."
export const e10: Element = {
  id: "10.0", level: 1, parent: BUSINESS,
  pcf_id: 19207,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssetTemplate, { of: FixedAsset, words: "the work of the business" }, {
    what: proposed([{ record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    use: proposed([{ record: PropertyStrategy }, { record: CapitalPlan }], TEMPLATE_DRAFT),
    worth: proposed([{ record: FixedAsset }, { record: Lease }], TEMPLATE_DRAFT),
    condition: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    keeper: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    end: proposed([{ decision: AssetDispositionDecision }, { record: FixedAsset }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  controls: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  mechanism: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  trigger: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  conditions: hole("it follows the function's contract, which a person writes and confirms (B2)"),
  purpose: hole("a person says what the business gets from this function (B2)"),
  arrows: derived(readersOfWhatItWrites),
};
