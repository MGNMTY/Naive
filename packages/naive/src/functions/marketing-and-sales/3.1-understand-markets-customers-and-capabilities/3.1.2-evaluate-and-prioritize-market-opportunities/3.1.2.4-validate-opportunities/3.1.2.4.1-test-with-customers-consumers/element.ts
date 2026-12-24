import { E3_1_2_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Founder } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { MarketStudy } from "../../../../../../records/types/market-study.record.ts";
import { Segment } from "../../../../../../records/types/segment.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10120, name: "Test with customers/consumers"
// APQC PCF 8.0, element 10120, definition: "Validating identified market opportunities by testing company's offerings on limited-size samples of the consumer population that are hypothesized to be representative of the target market at large and to have similar purchasing behavior. The feedback gained through consumer testing can be used to modify or reject product offerings before their full-scale launch, saving the company valuable resources, should the initial offering not be successful."
// Ours, printed from the slots below, name: "Collect the feedback on an offer tried out on a few buyers"
// Ours, printed from the slots below, definition: "Collect the feedback on an offer tried out on a few buyers, so that what people think of an offer tried out on a few buyers changes what the business does next. Who gave it is stated by the market study record. What it is about is stated by the market study record. What they said is stated by the market study record. What it adds up to is stated by the market study record and the product market fit record. What was done with it is stated by the segment record. It starts when the segment record is written. It reads the segment and product market fit records. It is held to the decision rights record. The founder performs it. It writes the market study record."
export const e3_1_2_4_1: Element = {
  id: "3.1.2.4.1", level: 5, parent: E3_1_2_4,
  pcf_id: 10120,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("collect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: ProductMarketFit, words: "an offer tried out on a few buyers" }, {
    from: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    about: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    says: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    means: proposed([{ record: MarketStudy }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    answer: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("consumer testing can be used to modify", DEFINITION_CUE, 0.82, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
