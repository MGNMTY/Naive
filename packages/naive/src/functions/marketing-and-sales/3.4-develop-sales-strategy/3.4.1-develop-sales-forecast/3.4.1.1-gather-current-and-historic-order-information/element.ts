import { E3_4_1, E3_4_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, MarketingAndSalesAgent, SalesForecast, SalesForecastComputation } from "../../../../shared/owed.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10134, name: "Gather current and historic order information"
// APQC PCF 8.0, element 10134, definition: "Gathering all information about sales orders into an index. Create a directory of all sales orders, whether open or those which have been fulfilled. Track what product/service was ordered, the quantity ordered, who ordered it, the delivery date, the shipping method, the unit price and line total, payment terms, and any discount applied."
// Ours, printed from the slots below, name: "Gather the information about past and open orders"
// Ours, printed from the slots below, definition: "Gather the information about past and open orders, so that anyone who may see it can rely on what is on record about past and open orders. What it says is stated by the sales order record. Where it comes from is stated by the sales order record. What it is used for is stated by sales forecast, which activity 3.4.1.3 computes. That it is right is shown by nothing, because nothing checks the gathered orders against what was invoiced yet. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when a period starts or the pipeline changes past a line. It reads the sales order record. It is held to the rule that a forecast counts only opportunities whose buyer, criteria and pain are known. The marketing and sales agent performs it. It computes sales forecast."
export const e3_4_1_1: Element = {
  id: "3.4.1.1", level: 4, parent: E3_4_1,
  pcf_id: 10134,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.57), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: SalesOrder, words: "past and open orders" }, {
    holds: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    source: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    used_for: proposed({ computed: SalesForecastComputation, from: E3_4_1_3 }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks the gathered orders against what was invoiced yet" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesForecast, type: "computed", place: "inside", by: SalesForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SalesOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
