import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_1_1 } from "../../../handles.ts";
import { Founder, RiskToleranceDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 16440, name: "Determine risk tolerance for organization"
// APQC PCF 8.0, element 16440, definition: "Recognizing the organization's tolerance for risk, given risk-return trade-offs for one or more anticipated and predictable consequences."
// Ours, printed from the slots below, name: "Make the decision about how much risk the business will accept"
// Ours, printed from the slots below, definition: "Make the decision about how much risk the business will accept, so that the choice about how much risk the business will accept is made once, by the one who may make it, for reasons that can be read later. The question is stated by the risk tolerance decision. What could be chosen is stated by the risk tolerance decision. The options are judged by the goal record. What is known about each option is stated by the money summary record and the goal record. Who may decide is stated by the decision rights record. What follows from it is stated by the policy record. It starts when the intake of a new business is finished, the risk policy's review date arrives or a goal changes. It reads the goal and money summary records. It is held to the decision rights record. The founder performs it. It writes the policy record. It records the risk tolerance decision."
export const e11_1_1_1: Element = {
  id: "11.1.1.1", level: 4, parent: E11_1_1,
  pcf_id: 16440,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: RiskToleranceDecision, words: "how much risk the business will accept" }, {
    question: proposed({ decision: RiskToleranceDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: RiskToleranceDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MoneySummary }, { record: Goal }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskToleranceDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E11_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
