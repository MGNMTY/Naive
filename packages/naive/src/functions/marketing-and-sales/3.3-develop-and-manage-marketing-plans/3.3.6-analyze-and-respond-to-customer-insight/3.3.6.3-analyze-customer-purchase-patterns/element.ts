import { E3_3_6, E3_3_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerInsight, CustomerInsightComputation, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 16615, name: "Analyze customer purchase patterns"
// APQC PCF 8.0, element 16615, definition: "Conducting analyses to uncover customer purchasing habits. Detect patterns and categorize users based on similar characteristics and behaviors, demographic information, geographic location, search history, etc."
// Ours, printed from the slots below, name: "Gather the knowledge about patterns in what customers buy"
// Ours, printed from the slots below, definition: "Gather the knowledge about patterns in what customers buy, so that what was learned about patterns in what customers buy is used by those who were not there. What was learned is stated by customer insight, which activity 3.3.6.3 computes. That it is so is shown by the sales order record. When it applies is stated by nothing, because no record says for which customers or how long a buying pattern holds. Who knows it is stated by nothing, because code finds the patterns and no record names who knows them. Others find it through customer insight, which activity 3.3.6.3 computes. When it stops being true is stated by nothing, because no record says when a buying pattern is too old to use. It starts when feedback arrives, a post arrives or a period's site data arrives. It reads the sales order record. It is held to the publication policy and consent records. The marketing and sales agent performs it. It computes customer insight."
export const e3_3_6_3: Element = {
  id: "3.3.6.3", level: 4, parent: E3_3_6,
  pcf_id: 16615,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: SalesOrder, words: "patterns in what customers buy" }, {
    learned: proposed({ computed: CustomerInsightComputation, from: E3_3_6_3 }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    applies: proposed({ none: "no record says for which customers or how long a buying pattern holds" }, TEMPLATE_DRAFT),
    holder: proposed({ none: "code finds the patterns and no record names who knows them" }, TEMPLATE_DRAFT),
    reached: proposed({ computed: CustomerInsightComputation, from: E3_3_6_3 }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a buying pattern is too old to use" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerInsight, type: "computed", place: "inside", by: CustomerInsightComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SalesOrder, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to uncover customer purchasing habits", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
