// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_1_1_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { ProductTemplate } from "../../metamodel/head-nouns.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EngagementMarginComputation = owed("engagement-margin", "computation", "a computation with no module yet");
const ServiceRun = owed("service-run", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20025, name: "Deliver Services"
// APQC PCF 8.0, element 20025, definition: "Offering services to customers. This is the act of providing service delivery as a core business practice and covers identifying strategies for performing service delivery, managing resources, and delivering services to the customer."
// Ours, printed from the slots below, name: "Deliver each product or service in the service catalogue"
// Ours, printed from the slots below, definition: "Deliver each product or service in the service catalogue, so that the customers the service catalogue is for get what they pay for, and the business earns from it. Which customers it is for is stated by the stakeholder profile record. What it does for them is stated by the service offer record. What it is made of is stated by the service offer record. What it costs them is stated by the price list record. How it reaches them is stated by the service engagement record and the service run record. Whether it is being made, sold or withdrawn is stated by the service offer record. What it earns is seen from engagement margin, which activity 5.1.1.2 computes."
export const e5: Element = {
  id: "5.0", level: 1, parent: BUSINESS,
  pcf_id: 20025,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProductTemplate, { of: ServiceOffer, words: "the service catalogue" }, {
    for: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    benefit: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    made_of: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    price: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    delivered: proposed([{ record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    stage: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    earns: proposed({ computed: EngagementMarginComputation, from: E5_1_1_2 }, TEMPLATE_DRAFT),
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
