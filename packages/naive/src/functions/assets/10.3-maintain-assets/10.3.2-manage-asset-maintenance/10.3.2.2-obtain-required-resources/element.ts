import { E10_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, SupplierContract } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { JobReadiness } from "../../../../../records/types/job-readiness.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 19247, name: "Obtain required resources"
// APQC PCF 8.0, element 19247, definition: "Gathering resources needed to complete all maintenance work. Verify that all resources have the proper training and skills to perform the work."
// Ours, printed from the slots below, name: "Obtain the resources for a maintenance job that has a date"
// Ours, printed from the slots below, definition: "Obtain the resources for a maintenance job that has a date, so that the work of a maintenance job that has a date is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the work order record. What is there is stated by the fixed asset record, the supplier contract record and the people record. When it is needed is stated by the work order record. Where it comes from is stated by the supplier record and the people record. What it costs is stated by the work order record. What happens when there is not enough is stated by nothing, because no record says what gives way when nobody can do the job on its date. It starts when the maintenance schedule brings a job due or a work order finishes. It reads the work order, fixed asset, supplier, supplier contract and people records. It is held to the decision rights record. The assets agent performs it. It writes the work order and job readiness records."
export const e10_3_2_2: Element = {
  id: "10.3.2.2", level: 4, parent: E10_3_2,
  pcf_id: 19247,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("obtain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ResourceTemplate, { of: WorkOrder, words: "a maintenance job that has a date" }, {
    what: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    have: proposed([{ record: FixedAsset }, { record: SupplierContract }, { record: People }], TEMPLATE_DRAFT),
    when: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    from: proposed([{ record: Supplier }, { record: People }], TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when nobody can do the job on its date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: JobReadiness, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: SupplierContract, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to complete all maintenance work", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
