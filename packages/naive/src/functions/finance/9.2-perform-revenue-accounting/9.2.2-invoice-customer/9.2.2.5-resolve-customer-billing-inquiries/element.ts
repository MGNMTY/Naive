import { E9_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

const BillingQuestionAsked = owed("billing-question-asked", "trigger", "a request with no module yet", "a customer asks a question about a bill");

// APQC PCF 8.0, element 10798, name: "Resolve customer billing inquiries"
// APQC PCF 8.0, element 10798, definition: "Checking and solving billing queries raised by customers."
// Ours, printed from the slots below, name: "Resolve each issue with a bill a customer questions"
// Ours, printed from the slots below, definition: "Resolve each issue with a bill a customer questions, so that what has gone wrong with a bill a customer questions is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record. What puts it right is stated by the invoice record. Who answers for it is stated by the element owners record. That it is over is shown by the support case record. It starts when a customer asks a question about a bill. It reads the support case, invoice, product, service offer and service engagement records. The finance agent performs it. It writes the invoice record."
export const e9_2_2_5: Element = {
  id: "9.2.2.5", level: 4, parent: E9_2_2,
  pcf_id: 10798,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "a bill a customer questions" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    fix: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    owner: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: BillingQuestionAsked }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
