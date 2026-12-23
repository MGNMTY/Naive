import { BUSINESS } from "../../../../core/element-id.ts";
import { type Element, type Subject, hole, objectOf, proposed } from "../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_AND_PROGRAM, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CarryOutDeal, Restructuring, StrategyAgent } from "../../../shared/owed.ts";
import { fromParent } from "../from-parent.ts";
import { E1_1, E1_1_5_1, E1_1_5_2, E1_1_5_3 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { CorporateTransaction } from "../../../../records/types/corporate-transaction.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../../records/types/exit.record.ts";
import { FounderAgreement } from "../../../../records/types/founder-agreement.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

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
const OfferArrived = owed("offer-arrived", "trigger", "an event with no module yet", "an offer to buy, merge or sell arrives");
const RestructuringReviewDue = owed("restructuring-review-due", "trigger", "a schedule with no module yet", "the review a goal set falls due");

// APQC PCF 8.0, element 16792, name: "Conduct organization restructuring opportunities"
// APQC PCF 8.0, element 16792, definition: "Examining the scope and contingencies for restructuring based on market situation and internal realities. Map the market forces over which any and all probabilities can be probed for utility and viability. Once the restructuring options have been analyzed and the due-diligence performed, execute the deal. Consider seeking professional services for assistance in formalizing these opportunities."
// Ours, printed from the slots below, name: "Make the decision about restructuring the business"
// Ours, printed from the slots below, definition: "Make the decision about restructuring the business, so that the choice about restructuring the business is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It starts when an offer to buy, merge or sell arrives or the review a goal set falls due. It reads the goal, constraints, ownership, exit, money summary and competitor records. It is held to the founder agreement and decision rights records. The strategy agent performs it. It writes the corporate transaction and request records. It records the restructuring decision."
export const e1_1_5: Element = {
  id: "1.1.5", level: 3, parent: E1_1,
  pcf_id: 16792,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("make", TEMPLATE_DRAFT) },
  object: decisionAbout("restructuring the business"),
  outputs: proposed([
    { record: Restructuring, type: "stored", place: "inside" },
    { record: CorporateTransaction, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Exit, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FounderAgreement, source: BUSINESS }, { ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: fromParent.StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: OfferArrived }, { kind: "schedule", ref: RestructuringReviewDue }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to decide whether to change the shape of the business, and to pursue one way or none", VIEW_DRAFT),
  arrows: hole("not derived yet"),
};
