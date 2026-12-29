import { E8_3_1, E8_3_1_9 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItRiskToleranceDecision, RiskEntryRequest } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";

// APQC PCF 8.0, element 20714, name: "Evaluate IT-related risks resiliency"
// APQC PCF 8.0, element 20714, definition: "Assess IT-related risk resilience strategies to ensure that the organization effectively manages its risk."
// Ours, printed from the slots below, name: "Carry out the assessment of the business's ability to withstand each IT risk"
// Ours, printed from the slots below, definition: "Carry out the assessment of the business's ability to withstand each IT risk, so that whether the business's ability to withstand each IT risk is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the IT risk tolerance decision. The evidence is stated by the configuration item record and the connection record. What was found is stated by a risk entry request that activity 8.3.1.9 raises. Who judges is stated by the activity assignments record. What is done about it is stated by the risk record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk, configuration item, connection, risk entry, service and continuity plan records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the request record. It raises a risk entry request."
export const e8_3_1_9: Element = {
  id: "8.3.1.9", level: 4, parent: E8_3_1,
  pcf_id: 20714,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "the business's ability to withstand each IT risk" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ request: RiskEntryRequest, raised_by: E8_3_1_9 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskEntryRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: RiskEntryRequest, place: "inside" },
    { record: Service, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the organization effectively manages its risk", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
