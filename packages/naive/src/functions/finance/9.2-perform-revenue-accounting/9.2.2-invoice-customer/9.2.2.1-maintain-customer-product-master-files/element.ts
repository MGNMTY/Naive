import { E9_2_2, E9_2_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, FixBillingDataRequest } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";

// APQC PCF 8.0, element 10794, name: "Maintain customer/product master files"
// APQC PCF 8.0, element 10794, definition: "Creating and updating a record of customers and the products being purchased by them in a database. This process element requires the organization to maintain a database of customers and their purchases. Such a master-file can be used to ensure customer touch point, enhance customer satisfaction, explore cross selling opportunities, and identify future trends. This database will include several particulars about the personal details of the organization's customers and a tracking of the products being sold."
// Ours, printed from the slots below, name: "Raise each request for a correction to customer or product details that bills rely on"
// Ours, printed from the slots below, definition: "Raise each request for a correction to customer or product details that bills rely on, so that whoever asks for a correction to customer or product details that bills rely on gets a fair answer in time. Who asks is stated by a request to fix billing data that activity 9.2.2.1 raises. What is asked is stated by a request to fix billing data that activity 9.2.2.1 raises. What entitles them to it is stated by nothing, because no record says what must be true of the details before a bill is made. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the customer account record, the product record and the service offer record. It starts when a sale is won, a service milestone is accepted or a billing period ends. It reads the customer, party, price list and service offer records. The finance agent performs it. It writes the request record."
export const e9_2_2_1: Element = {
  id: "9.2.2.1", level: 4, parent: E9_2_2,
  pcf_id: 10794,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: CustomerAccount, words: "a correction to customer or product details that bills rely on" }, {
    asker: proposed({ request: FixBillingDataRequest, raised_by: E9_2_2_1 }, TEMPLATE_DRAFT),
    asked: proposed({ request: FixBillingDataRequest, raised_by: E9_2_2_1 }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "no record says what must be true of the details before a bill is made" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed([{ record: CustomerAccount }, { record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], PROGRAM_SLOTS),
  output_types: proposed(["stored"], PROGRAM_SLOTS),
  inputs: proposed([
    { record: Customer, place: "inside" },
    { record: Party, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
