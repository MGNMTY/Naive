// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_5_1_2, E6_5_2_2, E6_5_3_4 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { Department } from "../../../records/types/department.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ComplaintSatisfactionComputation = owed("complaint-satisfaction", "computation", "a computation with no module yet");
const HandlingSatisfactionComputation = owed("handling-satisfaction", "computation", "a computation with no module yet");
const ProductSatisfactionComputation = owed("product-satisfaction", "computation", "a computation with no module yet");
const ReplyDocument = owed("reply", "document-kind", "a document kind with no module yet", "reply");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20085, name: "Manage Customer Service"
// APQC PCF 8.0, element 20085, definition: "Managing interactions with current customers after the delivery of products and services. This includes developing and planning customer service practices with a focus on handling inquiries after sales, feedback, warranties, recalls, and other related processes."
// Ours, printed from the slots below, name: "Manage the process for looking after customers once they have bought"
// Ours, printed from the slots below, definition: "Manage the process for looking after customers once they have bought, so that looking after customers once they have bought comes out the same way each time, whoever does the work. What starts it is stated by the sales order record and the activity record. What it takes in is stated by the support policy record, the product record and the relationship record. The steps are stated by the support policy record and the process record. The rules it is held to are stated by the support policy record and the obligation record. What comes out is stated by the support case record, the reply record and the recall record. Whether it goes right is seen from handling satisfaction, which activity 6.5.1.2 computes, complaint satisfaction, which activity 6.5.2.2 computes and product satisfaction, which activity 6.5.3.4 computes. Who answers for it is stated by the department record."
export const e6: Element = {
  id: "6.0", level: 1, parent: BUSINESS,
  pcf_id: 20085,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: SupportCase, words: "looking after customers once they have bought" }, {
    start: proposed([{ record: SalesOrder }, { record: Activity }], TEMPLATE_DRAFT),
    uses: proposed([{ record: SupportPolicy }, { record: Product }, { record: Relationship }], TEMPLATE_DRAFT),
    steps: proposed([{ record: SupportPolicy }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ record: SupportPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed([{ record: SupportCase }, { record: ReplyDocument }, { record: Recall }], TEMPLATE_DRAFT),
    watched: proposed([{ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, { computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }, { computed: ProductSatisfactionComputation, from: E6_5_3_4 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Department }, TEMPLATE_DRAFT),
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
