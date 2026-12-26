import { E3_5_5, E3_5_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PartnerAgreement, PartnerResults, PartnerResultsComputation } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10214, name: "Evaluate partner/alliance results"
// APQC PCF 8.0, element 10214, definition: "Examining the performance of its partners/alliances in selling its products/services. Use metrics such as growth in revenue generated, conversion rate, and total outreach to customers for assessing the performance results."
// Ours, printed from the slots below, name: "Evaluate the performance of each sales partner"
// Ours, printed from the slots below, definition: "Evaluate the performance of each sales partner, so that where each sales partner falls short is seen while there is still time to act. What was expected is stated by the partner agreement record. What happened is stated by the sales order record and the opportunity record. How far apart the two are is partner results, which activity 3.5.5.3 computes. Why they differ is stated by nothing, because no record says why a partner sells more or less than agreed. What is done about it is stated by nothing, because no record says what is done when a partner falls short. It starts when a partner agreement is signed or a partner's review falls due. It reads the partner agreement, opportunity, sales order, partner and contract records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the decision record record. It computes partner results."
export const e3_5_5_3: Element = {
  id: "3.5.5.3", level: 4, parent: E3_5_5,
  pcf_id: 10214,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: PartnerAgreement, words: "each sales partner" }, {
    expected: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { record: Opportunity }], TEMPLATE_DRAFT),
    gap: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a partner sells more or less than agreed" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says what is done when a partner falls short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: PartnerResults, type: "computed", place: "inside", by: PartnerResultsComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored", "computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Partner, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
