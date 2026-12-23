import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, type Subject, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_AND_PROGRAM, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { CarryOutDeal, Restructuring } from "../../../../shared/owed.ts";
import { E1_1_5, E1_1_5_1, E1_1_5_2, E1_1_5_3 } from "../../../handles.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { CorporateTransaction } from "../../../../../records/types/corporate-transaction.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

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

// APQC PCF 8.0, element 16795, name: "Analyze deal options"
// APQC PCF 8.0, element 16795, definition: "Examining various options shortlisted for assimilating new entities into the organization or dissociating from it. Undertake a piecemeal and comprehensive consideration of each option identified for acquisition, merger, de-merger, and divestment. Consider intangible and non-material aspects of the entities involved and synergic aspects. Consider the assistance of specialist professional services."
// Ours, printed from the slots below, name: "Analyze the decision about the deal to pursue"
// Ours, printed from the slots below, definition: "Analyze the decision about the deal to pursue, so that the choice about the deal to pursue is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the corporate transaction and request records. It writes the corporate transaction and request records. It records the restructuring decision."
export const e1_1_5_3: Element = {
  id: "1.1.5.3", level: 4, parent: E1_1_5,
  pcf_id: 16795,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: decisionAbout("the deal to pursue"),
  outputs: proposed([
    { record: Restructuring, type: "stored", place: "inside" },
    { record: CorporateTransaction, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_AND_PROGRAM),
  output_types: proposed(["stored"], VIEW_AND_PROGRAM),
  inputs: proposed([{ record: CorporateTransaction, place: "inside" }, { record: Request, place: "inside" }], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to settle whether one of the deals goes ahead, or none", VIEW_DRAFT),
  arrows: hole("not derived yet"),
};
