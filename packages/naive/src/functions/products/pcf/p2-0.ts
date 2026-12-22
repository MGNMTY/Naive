// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2_1_1_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { ProductTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ProductPerformanceComputation = owed("product-performance", "computation", "a computation with no module yet");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10003, name: "Develop and Manage Products and Services"
// APQC PCF 8.0, element 10003, definition: "Detailing practices and procedures related to the concept of developing and managing products and services. These are reflected in the process groups Govern and manage product/service development program [19696], Generate and define new product/service ideas [19698], and Develop products and services [10062]."
// Ours, printed from the slots below, name: "Develop and manage each product or service in the business's whole range"
// Ours, printed from the slots below, definition: "Develop and manage each product or service in the business's whole range, so that the customers the business's whole range is for get what they pay for, and the business earns from it. Which customers it is for is stated by the product record and the stakeholder profile record. What it does for them is stated by the product capability record and the value proposition record. What it is made of is stated by the product capability record and the bill of materials record. What it costs them is stated by the price list record. How it reaches them is stated by the business model record and the software release record. Whether it is being made, sold or withdrawn is stated by the product record. What it earns is seen from product performance, which activity 2.1.1.1 computes."
export const e2: Element = {
  id: "2.0", level: 1, parent: BUSINESS,
  pcf_id: 10003,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("develop and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProductTemplate, { of: Product, words: "the business's whole range" }, {
    for: proposed([{ record: Product }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    benefit: proposed([{ record: ProductCapability }, { record: ValueProposition }], TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductCapability }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    price: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    delivered: proposed([{ record: BusinessModel }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    stage: proposed({ record: Product }, TEMPLATE_DRAFT),
    earns: proposed({ computed: ProductPerformanceComputation, from: E2_1_1_1 }, TEMPLATE_DRAFT),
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
