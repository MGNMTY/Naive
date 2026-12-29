import { E8_3_3, E8_3_3_8 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItRiskToleranceDecision, ItThreatAssessment, ItThreatAssessmentComputation, RiskReportingDecision } from "../../../../shared/owed.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { SavedView } from "../../../../../records/types/saved-view.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20726, name: "Establish risk reporting capabilities and responsibilities"
// APQC PCF 8.0, element 20726, definition: "Establishing processes to communicate IT risk to the organization."
// Ours, printed from the slots below, name: "Set up the report on IT risk"
// Ours, printed from the slots below, definition: "Set up the report on IT risk, so that its readers know how IT risk stands, and can trust the figures without asking again. Who reads it is stated by the risk reporting decision. What they decide with it is stated by the IT risk tolerance decision. The period it covers is stated by the risk reporting decision. What it says is stated by it threat assessment, which activity 8.3.3.8 computes. Its figures come from the risk record and the control record. When it is due is stated by the risk reporting decision. Who stands behind it is stated by the risk reporting decision. It starts when the it threat assessment record is written or the policy record is written. It reads the risk, it threat assessment, people and policy records. It is held to the decision rights record. The founder performs it. It writes the request and saved view records. It records the risk reporting decision."
export const e8_3_3_6: Element = {
  id: "8.3.3.6", level: 4, parent: E8_3_3,
  pcf_id: 20726,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: RiskReportingDecision, words: "IT risk" }, {
    readers: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    decides: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    period: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    content: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_8 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: Control }], TEMPLATE_DRAFT),
    due: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    signed_by: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskReportingDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: SavedView, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ItThreatAssessment, place: "inside" },
    { record: People, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to communicate IT risk to the organization", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
