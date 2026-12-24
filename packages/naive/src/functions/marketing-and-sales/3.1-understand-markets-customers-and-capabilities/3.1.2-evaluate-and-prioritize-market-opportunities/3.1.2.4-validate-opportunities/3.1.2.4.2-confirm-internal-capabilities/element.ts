import { E3_1_2_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { Connection } from "../../../../../../records/types/connection.record.ts";
import { MarketStudy } from "../../../../../../records/types/market-study.record.ts";
import { ProductCapability } from "../../../../../../records/types/product-capability.record.ts";
import { Segment } from "../../../../../../records/types/segment.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10121, name: "Confirm internal capabilities"
// APQC PCF 8.0, element 10121, definition: "Verifying that the company has sufficient infrastructure and resources to deliver their offerings in a timely and cost-effective manner, and that it is able to scale up from the small-scale market samples, used for consumer testing, to the entire identified market segment."
// Ours, printed from the slots below, name: "Confirm the capability for serving a whole customer group"
// Ours, printed from the slots below, definition: "Confirm the capability for serving a whole customer group, so that the business can do what serving a whole customer group asks of it when it is needed. What it lets the business do is stated by the product capability record. How well it can do it today is stated by the product capability record and the market study record. How well it needs to is stated by the segment record. It rests on the team plan record and the connection record. What the shortfall costs is stated by nothing, because no record puts a cost on being unable to serve a customer group. Who answers for it is stated by the product capability record. It starts when the segment record is written. It reads the segment and product capability records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_2_4_2: Element = {
  id: "3.1.2.4.2", level: 5, parent: E3_1_2_4,
  pcf_id: 10121,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: ProductCapability, words: "serving a whole customer group" }, {
    does: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    level: proposed([{ record: ProductCapability }, { record: MarketStudy }], TEMPLATE_DRAFT),
    needed: proposed({ record: Segment }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: TeamPlan }, { record: Connection }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record puts a cost on being unable to serve a customer group" }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
