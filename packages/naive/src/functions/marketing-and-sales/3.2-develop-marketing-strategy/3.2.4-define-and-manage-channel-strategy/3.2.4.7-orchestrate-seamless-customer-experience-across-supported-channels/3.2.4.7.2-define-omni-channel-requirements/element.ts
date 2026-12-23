import { E3_2_4_7 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { Channel } from "../../../../../../records/types/channel.record.ts";
import { CustomerJourney } from "../../../../../../records/types/customer-journey.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";

// APQC PCF 8.0, element 16591, name: "Define omni-channel requirements"
// APQC PCF 8.0, element 16591, definition: "Identifying necessary preconditions that a channel should fulfill in order to be included as one of the adopted channels, such as required throughput capacities, service capabilities, competitive pricing, and alignment with organizational marketing strategies."
// Ours, printed from the slots below, name: "Define each requirement of a channel that joins the shared customer journey"
// Ours, printed from the slots below, definition: "Define each requirement of a channel that joins the shared customer journey, so that whoever makes a channel that joins the shared customer journey, and whoever checks it, mean the same thing by done. What must hold is stated by the customer journey record. Where it comes from is stated by the customer experience strategy record. What must meet it is stated by the channel record. By when it must hold is stated by nothing, because no record says by when a channel must be ready to join. That it holds is shown by the customer journey record. It is changed or dropped only by the decision rights record. It starts when the channel record is written. It reads the customer journey, channel and customer experience strategy records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the customer journey record."
export const e3_2_4_7_2: Element = {
  id: "3.2.4.7.2", level: 5, parent: E3_2_4_7,
  pcf_id: 16591,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.67), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Channel, words: "a channel that joins the shared customer journey" }, {
    must_hold: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Channel }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when a channel must be ready to join" }, TEMPLATE_DRAFT),
    check: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: Channel, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
