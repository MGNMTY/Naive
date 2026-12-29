import { E8_3_1, E8_3_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItRiskToleranceDecision, RiskEntryRequest } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 20709, name: "Establish IT risk tolerance"
// APQC PCF 8.0, element 20709, definition: "Determine the specific maximum risk to take in quantitative terms for each relevant risk sub-category, including strategic, operational, financial, and compliance risks."
// Ours, printed from the slots below, name: "Make the decision about the most risk to accept in company systems"
// Ours, printed from the slots below, definition: "Make the decision about the most risk to accept in company systems, so that the choice about the most risk to accept in company systems is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT risk tolerance decision. What could be chosen is stated by the IT risk tolerance decision. The options are judged by the constraints record and the industry anatomy record. What is known about each option is stated by the risk record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the control record and a risk entry request that activity 8.3.1.4 raises. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk, constraints, industry anatomy and money summary records. It is held to the decision rights and delegation records. The founder performs it. It writes the request record. It records the IT risk tolerance decision."
export const e8_3_1_3: Element = {
  id: "8.3.1.3", level: 4, parent: E8_3_1,
  pcf_id: 20709,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ItRiskToleranceDecision, words: "the most risk to accept in company systems" }, {
    question: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Risk }, TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed([{ record: Control }, { request: RiskEntryRequest, raised_by: E8_3_1_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItRiskToleranceDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_3_1 },
    { ref: Delegation, source: E8_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
