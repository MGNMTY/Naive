import { E3_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { NeedTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";

// APQC PCF 8.0, element 11785, name: "Understand customer business and requirements"
// APQC PCF 8.0, element 11785, definition: "Deepening knowledge about the customer's field of operation and business needs."
// Ours, printed from the slots below, name: "Understand each need of a buyer's own business"
// Ours, printed from the slots below, definition: "Understand each need of a buyer's own business, so that the business can tell which needs of a buyer's own business are worth meeting, and when one has been met. Who has it is stated by the opportunity record. What is lacking is stated by the opportunity record. Whether it is needed or wanted is stated by nothing, because no record says whether a buyer needs a thing or only wants it. How often it is felt, and what it costs, is stated by the opportunity record. How it is met today is stated by nothing, because no record says how this buyer copes today. That it is real is shown by the interaction record. What would count as met is stated by the opportunity record. It starts when a request for a proposal arrives, a request for a quote arrives or a qualified opportunity asks for a price. It reads the opportunity record. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the opportunity and customer account records."
export const e3_5_3_6: Element = {
  id: "3.5.3.6", level: 4, parent: E3_5_3,
  pcf_id: 11785,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: Opportunity, words: "a buyer's own business" }, {
    who: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    lack: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record says whether a buyer needs a thing or only wants it" }, TEMPLATE_DRAFT),
    weight: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    met_today: proposed({ none: "no record says how this buyer copes today" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    met_when: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Opportunity, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Opportunity, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
