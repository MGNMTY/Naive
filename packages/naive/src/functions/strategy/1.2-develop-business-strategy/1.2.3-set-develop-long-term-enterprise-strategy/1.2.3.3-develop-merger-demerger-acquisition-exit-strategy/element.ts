import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_3 } from "../../../handles.ts";
import { CorporateTransaction } from "../../../../../records/types/corporate-transaction.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../../../records/types/exit.record.ts";
import { FounderAgreement } from "../../../../../records/types/founder-agreement.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 16805, name: "Develop merger/demerger/acquisition/exit strategy"
// APQC PCF 8.0, element 16805, definition: "Defining a strategy for corporate development. Include providing a framework for evaluating merger and acquisition candidates; and planning for a value creation through merging/demerging with a company, acquiring a company, or exiting from an already merged/acquired company."
// Ours, printed from the slots below, name: "Develop the strategy for buying, joining, splitting off or selling a business"
// Ours, printed from the slots below, definition: "Develop the strategy for buying, joining, splitting off or selling a business, so that the separate choices about buying, joining, splitting off or selling a business pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the ownership record. The approach chosen is stated by the exit record. What it chooses not to do is stated by the exit record. Why it should work is stated by the value proposition record and the exit record. Whether it works is seen from the corporate transaction record. It is settled, and changed, only by the founder agreement record and the decision rights record. It starts when the value proposition is accepted. It reads the value proposition, goal and ownership records. It is held to the founder agreement and decision rights records. The strategy agent performs it. It writes the exit record."
export const e1_2_3_3: Element = {
  id: "1.2.3.3", level: 4, parent: E1_2_3,
  pcf_id: 16805,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Exit, words: "buying, joining, splitting off or selling a business" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Ownership }, TEMPLATE_DRAFT),
    approach: proposed({ record: Exit }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Exit }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValueProposition }, { record: Exit }], TEMPLATE_DRAFT),
    progress: proposed({ record: CorporateTransaction }, TEMPLATE_DRAFT),
    settled_by: proposed([{ record: FounderAgreement }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Exit, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Ownership, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: FounderAgreement, source: E1_2_3 },
    { ref: DecisionRights, source: E1_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
