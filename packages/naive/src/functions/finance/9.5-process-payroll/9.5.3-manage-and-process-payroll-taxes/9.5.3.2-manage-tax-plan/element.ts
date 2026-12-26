import { E9_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, PayrollTaxPlanDecision } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 14076, name: "Manage tax plan"
// APQC PCF 8.0, element 14076, definition: "Overseeing maintaining the reduction of payroll taxes [14075]."
// Ours, printed from the slots below, name: "Apply the plan for payroll tax in every pay run"
// Ours, printed from the slots below, definition: "Apply the plan for payroll tax in every pay run, so that those who work on payroll tax in every pay run reach one result by a date, and each knows their part. The result it is meant to reach is stated by the payroll tax plan decision. The work that gets there is stated by the payroll tax plan decision. Who does each part is stated by the activity assignments record. By when each part is done is stated by the pay run record and the obligation record. The money and hours it may use are stated by nothing, because no record says what the tax plan may cost. What it takes for granted is stated by the people record and the pay run record. Whether it is on course is seen from the pay run record. It is approved only by the decision rights record. It starts when a pay run is paid or a filing date on an obligation nears. It reads the decision record, pay run, filing and policy records. It is held to the obligation record. The finance agent performs it. It writes the decision record record."
export const e9_5_3_2: Element = {
  id: "9.5.3.2", level: 4, parent: E9_5_3,
  pcf_id: 14076,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("apply", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: PayRun, words: "payroll tax in every pay run" }, {
    result: proposed({ decision: PayrollTaxPlanDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: PayrollTaxPlanDecision }, TEMPLATE_DRAFT),
    who: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    dates: proposed([{ record: PayRun }, { record: Obligation }], TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what the tax plan may cost" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: People }, { record: PayRun }], TEMPLATE_DRAFT),
    progress: proposed({ record: PayRun }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: PayRun, place: "inside" },
    { record: Filing, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
