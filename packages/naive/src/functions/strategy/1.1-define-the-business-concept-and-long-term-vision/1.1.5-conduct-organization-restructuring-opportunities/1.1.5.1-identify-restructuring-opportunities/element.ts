import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, type Subject, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM } from "../../../../metamodel/sources.ts";
import { CarryOutDeal, Restructuring } from "../../../../shared/owed.ts";
import { E1_1_5, E1_1_5_1, E1_1_5_2, E1_1_5_3 } from "../../../handles.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { CorporateTransaction } from "../../../../../records/types/corporate-transaction.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../../../records/types/exit.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";

/**
 * The one decision this process makes, about the part of it an element works on. Each deal looked at is a corporate
 * transaction record: 1.1.5.1 writes what would change hands, and 1.1.5.2 writes what diligence found. The question is
 * the restructuring decision's own, because no field of a deal states one. The goals say what the business means to reach
 * and the constraints what it must not do. The decision rights name who decides the class ownership-or-control, and a deal
 * that goes ahead is carried out by request.
 */
const decisionAbout = (words: Subject["words"]) => proposed(objectOf(DecisionTemplate, { of: BUSINESS, words }, {
  question: { decision: Restructuring },
  options: { record: CorporateTransaction, writer: E1_1_5_1 },
  criteria: [{ record: Goal }, { record: Constraints }],
  evidence: { record: CorporateTransaction, writer: E1_1_5_2 },
  decider: { record: DecisionRights },
  consequences: { request: CarryOutDeal, raised_by: E1_1_5_3 },
}), TEMPLATE_DRAFT);

// APQC PCF 8.0, element 16793, name: "Identify restructuring opportunities"
// APQC PCF 8.0, element 16793, definition: "Identifying opportunities for restructuring the organization, through an analysis of internal viability and external contingency. Conduct a broad-based survey of the market landscape, taking the large-scale trends and movements into account, to determine the necessity and possibility of restructuring the organization. Review the organization's internal capacities, the readiness of its process frameworks, the robustness of its financials, the capableness of its systems, the resourcefulness of its personnel, etc. for assimilating an extensive overhaul."
// Ours, printed from the slots below, name: "Identify the decision about each way to restructure the business"
// Ours, printed from the slots below, definition: "Identify the decision about each way to restructure the business, so that the choice about each way to restructure the business is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the goal, constraints, ownership, exit, money summary, competitor and corporate transaction records. It writes the corporate transaction record."
export const e1_1_5_1: Element = {
  id: "1.1.5.1", level: 4, parent: E1_1_5,
  pcf_id: 16793,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: decisionAbout("each way to restructure the business"),
  outputs: proposed([{ record: CorporateTransaction, type: "stored", place: "inside" }], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Exit, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: CorporateTransaction, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine the necessity and possibility of restructuring the organization", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
