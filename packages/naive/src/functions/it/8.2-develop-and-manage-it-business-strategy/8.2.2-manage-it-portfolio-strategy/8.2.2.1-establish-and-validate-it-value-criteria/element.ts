import { E8_2_2, E8_2_6_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItPortfolioValueComputation, ItValueCriteriaDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 20661, name: "Establish and validate IT value criteria"
// APQC PCF 8.0, element 20661, definition: "Create and certify the standards to determine the value of the investments, projects, and activities of IT function for the overall business objectives."
// Ours, printed from the slots below, name: "Set the policy on choosing which IT projects are worth their money"
// Ours, printed from the slots below, definition: "Set the policy on choosing which IT projects are worth their money, so that every case of choosing which IT projects are worth their money is decided the same way, without asking each time. The rules are stated by the IT value criteria decision. Whom and what they bind is stated by the project record. The figures it fixes are stated by the IT value criteria decision. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from it portfolio value, which activity 8.2.6.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no record gives a date to read the criteria again. It starts when a business case is decided, a technology concept is promoted or the budget changes. It reads the goal and strategic initiative records. It is held to the decision rights record. The founder performs it. It records the IT value criteria decision."
export const e8_2_2_1: Element = {
  id: "8.2.2.1", level: 4, parent: E8_2_2,
  pcf_id: 20661,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: ItValueCriteriaDecision, words: "choosing which IT projects are worth their money" }, {
    rules: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    binds: proposed({ record: Project }, TEMPLATE_DRAFT),
    limits: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record gives a date to read the criteria again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItValueCriteriaDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine the value of the investments , projects , and activities of IT function for the overall business objectives", DEFINITION_CUE, 0.93),
  arrows: derived(readersOfWhatItWrites),
};
