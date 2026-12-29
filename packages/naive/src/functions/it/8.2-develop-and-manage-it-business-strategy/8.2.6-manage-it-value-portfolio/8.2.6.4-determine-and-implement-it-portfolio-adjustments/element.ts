import { E8_2_6, E8_2_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItPortfolioValue, ItPortfolioValueComputation, PortfolioAdjustmentDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20697, name: "Determine and implement IT portfolio adjustments"
// APQC PCF 8.0, element 20697, definition: "Determining and implementing IT investments, projects, and activities based on trending technological advancements in the existing environment in order to achieve overall business objectives."
// Ours, printed from the slots below, name: "Make each change to the set of IT projects the business pays for"
// Ours, printed from the slots below, definition: "Make each change to the set of IT projects the business pays for, so that the set of IT projects the business pays for is altered on purpose, and what depended on the old way still works. What is altered is stated by the portfolio adjustment decision. Why it is made is stated by the portfolio adjustment decision and it portfolio value, which activity 8.2.6.2 computes. Whom and what it touches is stated by the project record and the budget record. What could go wrong is stated by the portfolio adjustment decision. How it is undone is stated by the portfolio adjustment decision. It is approved only by the decision rights record. That it took hold is shown by the project record. It starts when the it portfolio value record is written. It reads the it portfolio value, project, budget and metric reading records. The founder performs it. It writes the decision record, project and request records. It records the portfolio adjustment decision."
export const e8_2_6_4: Element = {
  id: "8.2.6.4", level: 4, parent: E8_2_6,
  pcf_id: 20697,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: PortfolioAdjustmentDecision, words: "the set of IT projects the business pays for" }, {
    from_to: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    reason: proposed([{ decision: PortfolioAdjustmentDecision }, { computed: ItPortfolioValueComputation, from: E8_2_6_2 }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    risk: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    back: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PortfolioAdjustmentDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPortfolioValue, place: "inside" },
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve overall business objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
