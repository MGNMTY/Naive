import { E3_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExecutionRoadmapDocument, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";

// APQC PCF 8.0, element 20005, name: "Develop and manage execution roadmap"
// APQC PCF 8.0, element 20005, definition: "Determining the actions that need to be taken for successful multichannel marketing, the ordering, timing and dependencies of the steps, and the governance mechanism for reviewing and changing the protocol, if needed."
// Ours, printed from the slots below, name: "Draw up and keep the plan for putting the chosen channels to work"
// Ours, printed from the slots below, definition: "Draw up and keep the plan for putting the chosen channels to work, so that those who work on putting the chosen channels to work reach one result by a date, and each knows their part. The result it is meant to reach is stated by the channel record. The work that gets there is stated by the execution roadmap record. Who does each part is stated by the channel record. By when each part is done is stated by nothing, because a channel has no start date and the roadmap reads only channels. The money and hours it may use are stated by the channel record and the budget record. What it takes for granted is stated by nothing, because no record says what the rollout of the channels takes for granted. Whether it is on course is seen from the channel record. It is approved only by the decision rights record. It starts when the channel record is written. It reads the channel record. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It compiles execution roadmap."
export const e3_2_4_8: Element = {
  id: "3.2.4.8", level: 4, parent: E3_2_4,
  pcf_id: 20005,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("draw up and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Channel, words: "putting the chosen channels to work" }, {
    result: proposed({ record: Channel }, TEMPLATE_DRAFT),
    work: proposed({ record: ExecutionRoadmapDocument }, TEMPLATE_DRAFT),
    who: proposed({ record: Channel }, TEMPLATE_DRAFT),
    dates: proposed({ none: "a channel has no start date and the roadmap reads only channels" }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Channel }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the rollout of the channels takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Channel }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExecutionRoadmapDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Channel, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to be taken for successful multichannel marketing", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
