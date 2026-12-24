import { E10_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BuildBuyOrLeaseDecision, Founder, PropertyStrategy } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { PropertyOption } from "../../../../../records/types/property-option.record.ts";

// APQC PCF 8.0, element 10957, name: "Determine build, buy, or lease decision"
// APQC PCF 8.0, element 10957, definition: "Deciding whether to buy or build properties. Study the market forces about property prices and cost of construction in order to take decisions based on the market research."
// Ours, printed from the slots below, name: "Make the decision about whether to build, buy or lease a place, or work without one"
// Ours, printed from the slots below, definition: "Make the decision about whether to build, buy or lease a place, or work without one, so that the choice about whether to build, buy or lease a place, or work without one is made once, by the one who may make it, for reasons that can be read later. The question is stated by the property strategy record. What could be chosen is stated by the property option record. The options are judged by the property strategy record and the budget record. What is known about each option is stated by the property option record and the lease record. Who may decide is stated by the decision rights record. What follows from it is stated by the build, buy or lease decision. It starts when the property strategy record is written. It reads the property strategy, budget, lease and fixed asset records. It is held to the decision rights record. The founder performs it. It writes the property option record. It records the build, buy or lease decision."
export const e10_1_1_3: Element = {
  id: "10.1.1.3", level: 4, parent: E10_1_1,
  pcf_id: 10957,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: PropertyOption, words: "whether to build, buy or lease a place, or work without one" }, {
    question: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    options: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: PropertyStrategy }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: PropertyOption }, { record: Lease }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: BuildBuyOrLeaseDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PropertyOption, type: "stored", place: "inside" },
    { record: BuildBuyOrLeaseDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Lease, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
