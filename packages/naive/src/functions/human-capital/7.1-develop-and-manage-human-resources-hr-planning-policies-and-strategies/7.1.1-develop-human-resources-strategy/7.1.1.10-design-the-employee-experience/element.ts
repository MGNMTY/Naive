import { E7_1_1, E7_5_1_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EmployeeSurveyResponse, EngagementAndRetentionIndicatorsComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";
import { EmployeeJourney } from "../../../../../records/types/employee-journey.record.ts";

// APQC PCF 8.0, element 21639, name: "Design the employee experience"
// APQC PCF 8.0, element 21639, definition: "Designing the intended end-to-end employee experience across key moments in the employee lifecycle to support engagement, performance, retention, and alignment with organizational culture and workforce objectives."
// Ours, printed from the slots below, name: "Settle the design of an employee's time at the business, from joining to leaving"
// Ours, printed from the slots below, definition: "Settle the design of an employee's time at the business, from joining to leaving, so that whoever makes an employee's time at the business, from joining to leaving knows what to make, and it does what it is for once made. What it must do is stated by the team plan record and the values record. Its parts, and how they fit, are stated by the team plan record. How it behaves in use is stated by the employee survey response record. What it must stay within is stated by the constraints record. Why this was chosen is stated by the values record. That it works is shown by engagement and retention indicators, which activity 7.5.1.7 computes. It is approved only by the decision rights record. It starts when the team plan record is written. It reads the team plan, values and people records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It writes the employee journey record."
export const e7_1_1_10: Element = {
  id: "7.1.1.10", level: 4, parent: E7_1_1,
  pcf_id: 21639,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: People, words: "an employee's time at the business, from joining to leaving" }, {
    does: proposed([{ record: TeamPlan }, { record: Values }], TEMPLATE_DRAFT),
    made_of: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    behaves: proposed({ record: EmployeeSurveyResponse }, TEMPLATE_DRAFT),
    limits: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    why: proposed({ record: Values }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: EmployeeJourney, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Values, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support engagement", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
