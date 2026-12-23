import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessModelTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BusinessModelGovernanceDecision, Founder, StakeholderProfile } from "../../../../shared/owed.ts";
import { E1_4_1 } from "../../../handles.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 20949, name: "Adopt the business model"
// APQC PCF 8.0, element 20949, definition: "Consenting to a particular business model and formally accepting it to serve as the set of guiding principles in operating the company."
// Ours, printed from the slots below, name: "Put into use the business model of the business"
// Ours, printed from the slots below, definition: "Put into use the business model of the business, so that the business can be seen to earn more than it costs before it is built out. Who pays, and who uses, is stated by the stakeholder profile record. What they get is stated by the value proposition record. How it reaches them is stated by the business model record. How it earns is stated by the business model record. What it takes to run is stated by the business model record. What must be true for it to work is stated by the bet record. It starts when the value proposition is accepted. It reads the business model record. It is held to the business model governance record. The founder performs it. It writes the business model record."
export const e1_4_1_4: Element = {
  id: "1.4.1.4", level: 4, parent: E1_4_1,
  pcf_id: 20949,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("put into use", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessModelTemplate, { of: BusinessModel, words: "the business" }, {
    customers: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    value: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    reaches: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    earns: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    takes: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    must_be_true: proposed({ record: Bet }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to serve as the set of guiding principles in operating the company", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
