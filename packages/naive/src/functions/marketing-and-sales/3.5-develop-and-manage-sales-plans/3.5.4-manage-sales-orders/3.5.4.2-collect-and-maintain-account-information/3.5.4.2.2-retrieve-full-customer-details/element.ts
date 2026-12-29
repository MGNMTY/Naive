import { E3_5_4_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { CustomerAccount } from "../../../../../../records/types/customer-account.record.ts";
import { Party } from "../../../../../../records/types/party.record.ts";
import { SalesOrder } from "../../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10202, name: "Retrieve full customer details"
// APQC PCF 8.0, element 10202, definition: "Obtaining detailed information about customers."
// Ours, printed from the slots below, name: "Look up the information about one customer across every record"
// Ours, printed from the slots below, definition: "Look up the information about one customer across every record, so that anyone who may see it can rely on what is on record about one customer across every record. What it says is stated by the customer account record and the relationship record. Where it comes from is stated by the relationship record, the party record and the sales order record. What it is used for is stated by the sales order record and the support case record. That it is right is shown by the party record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_4_2_2: Element = {
  id: "3.5.4.2.2", level: 5, parent: E3_5_4_2,
  pcf_id: 10202,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("look up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "one customer across every record" }, {
    holds: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: Party }, { record: SalesOrder }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: SalesOrder }, { record: SupportCase }], TEMPLATE_DRAFT),
    correct: proposed({ record: Party }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
