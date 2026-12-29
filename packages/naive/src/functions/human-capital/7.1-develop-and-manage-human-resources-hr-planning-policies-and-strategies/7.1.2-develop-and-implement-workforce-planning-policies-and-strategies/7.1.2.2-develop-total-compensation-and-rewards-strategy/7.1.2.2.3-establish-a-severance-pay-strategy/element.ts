import { E7_1_2_2 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Founder, WorkforceProgramsDecision } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../../records/types/delegation.record.ts";
import { MoneySummary } from "../../../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";
import { CompensationPlan } from "../../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 21645, name: "Establish a severance pay strategy"
// APQC PCF 8.0, element 21645, definition: "Defining the approach to severance pay, including principles and guidelines, to support workforce transitions while managing financial, legal, and reputational considerations."
// Ours, printed from the slots below, name: "Set the strategy for severance pay"
// Ours, printed from the slots below, definition: "Set the strategy for severance pay, so that the separate choices about severance pay pull the same way. The goal it serves is stated by nothing, because no record says what severance pay is meant to achieve. What stands in the way is stated by the budget record and the obligation record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from nothing, because no reading says whether severance pay does what it is for. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_2_3: Element = {
  id: "7.1.2.2.3", level: 5, parent: E7_1_2_2,
  pcf_id: 21645,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: CompensationPlan, words: "severance pay" }, {
    end: proposed({ none: "no record says what severance pay is meant to achieve" }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: Obligation }], TEMPLATE_DRAFT),
    approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no reading says whether severance pay does what it is for" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2_2 },
    { ref: Delegation, source: E7_1_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support workforce transitions while managing financial", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
