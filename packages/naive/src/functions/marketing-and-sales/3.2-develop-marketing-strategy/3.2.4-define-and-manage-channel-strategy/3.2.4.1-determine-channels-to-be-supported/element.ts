import { E3_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 20001, name: "Determine channels to be supported"
// APQC PCF 8.0, element 20001, definition: "Deciding which distributors, wholesalers and retailers the company will use to promote its offerings and to distribute its products and services to the target market. Narrowing down which intermediaries the company will use will affect retail prices of individual products, and should therefore be included in the pricing analysis."
// Ours, printed from the slots below, name: "Make the decision about which channels to support"
// Ours, printed from the slots below, definition: "Make the decision about which channels to support, so that the choice about which channels to support is made once, by the one who may make it, for reasons that can be read later. The question is stated by the channel record. What could be chosen is stated by the channel record. The options are judged by the constraints record and the budget record. What is known about each option is stated by the segment record and the stakeholder profile record. Who may decide is stated by the decision rights record. What follows from it is stated by the channel record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the segment, stakeholder profile, constraints and budget records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_4_1: Element = {
  id: "3.2.4.1", level: 4, parent: E3_2_4,
  pcf_id: 20001,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Channel, words: "which channels to support" }, {
    question: proposed({ record: Channel }, TEMPLATE_DRAFT),
    options: proposed({ record: Channel }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Segment }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to promote its offerings and to distribute its products and services to the target market", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
