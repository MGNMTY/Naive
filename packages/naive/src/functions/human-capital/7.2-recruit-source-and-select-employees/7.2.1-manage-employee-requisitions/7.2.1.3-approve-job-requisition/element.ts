import { E7_2_1, E7_2_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, StaffingAlignment, StaffingAlignmentComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { JobRequisition } from "../../../../../records/types/job-requisition.record.ts";

// APQC PCF 8.0, element 21697, name: "Approve job requisition"
// APQC PCF 8.0, element 21697, definition: "Reviewing and authorizing requests to fill positions to ensure alignment with workforce plans, budget constraints, and organizational approval requirements"
// Ours, printed from the slots below, name: "Make the decision about whether to hire for an empty role"
// Ours, printed from the slots below, definition: "Make the decision about whether to hire for an empty role, so that the choice about whether to hire for an empty role is made once, by the one who may make it, for reasons that can be read later. The question is stated by the job requisition record. What could be chosen is stated by the team plan record. The options are judged by staffing alignment, which activity 7.2.1.1 computes and the budget record. What is known about each option is stated by the job requisition record and the money summary record. Who may decide is stated by the decision rights record. What follows from it is stated by the job requisition record. It starts when the staffing alignment record is written. It reads the job requisition, staffing alignment, budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It writes the job requisition record."
export const e7_2_1_3: Element = {
  id: "7.2.1.3", level: 4, parent: E7_2_1,
  pcf_id: 21697,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: JobRequisition, words: "whether to hire for an empty role" }, {
    question: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    options: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    criteria: proposed([{ computed: StaffingAlignmentComputation, from: E7_2_1_1 }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: JobRequisition }, { record: MoneySummary }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: JobRequisition, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JobRequisition, place: "inside" },
    { record: StaffingAlignment, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_2_1 },
    { ref: Delegation, source: E7_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure alignment with workforce plans", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
