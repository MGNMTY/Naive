import { BUSINESS } from "../../../../../../core/element-id.ts";
import { type Element, type Subject, hole, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../../metamodel/sources.ts";
import { CarryOutDeal, Restructuring, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_1_5_1, E1_1_5_2, E1_1_5_3 } from "../../../../handles.ts";
import { Constraints } from "../../../../../../records/types/constraints.record.ts";
import { CorporateTransaction } from "../../../../../../records/types/corporate-transaction.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";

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

// APQC PCF 8.0, element 16797, name: "Evaluate merger options"
// APQC PCF 8.0, element 16797, definition: "Appraising entities identified as being suitable for a merger, taking stock of the restructuring opportunities within the firm and the market. Verify the appropriateness and viability of such options. Assess these entities to ensure their pertinence to the contextual state-of-affairs in the market, as well as a fit with the resources and capabilities of the organization itself. (This process can be carried out, in its entirety, by qualified in-house personnel or may be designated to specialist professional services providers.)"
// Ours, printed from the slots below, name: "Evaluate the decision about merging with another business"
// Ours, printed from the slots below, definition: "Evaluate the decision about merging with another business, so that the choice about merging with another business is made once, by the one who may make it, for reasons that can be read later. The question is stated by the restructuring decision. What could be chosen is stated by the corporate transaction record that activity 1.1.5.1 writes. The options are judged by the goal record and the constraints record. What is known about each option is stated by the corporate transaction record that activity 1.1.5.2 writes. Who may decide is stated by the decision rights record. What follows from it is stated by a carry out deal request that activity 1.1.5.3 raises. It reads the corporate transaction record. The strategy agent performs it."
export const e1_1_5_3_2: Element = {
  id: "1.1.5.3.2", level: 5, parent: E1_1_5_3,
  pcf_id: 16797,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: decisionAbout("merging with another business"),
  outputs: hole("no record type holds the answer a judge gives, so it is kept in the run, and the person task of activity 1.1.5.3 reads it to choose the deal it offers"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: CorporateTransaction, place: "inside" }], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, PROGRAM_SLOTS),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure their pertinence to the contextual state - of - affairs in the market", DEFINITION_CUE, 0.77),
  arrows: hole("not derived yet"),
};
