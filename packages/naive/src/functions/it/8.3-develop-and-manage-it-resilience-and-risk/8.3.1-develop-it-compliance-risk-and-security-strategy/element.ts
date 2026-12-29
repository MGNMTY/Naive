import { BUSINESS } from "../../../../core/element-id.ts";
import { E9_8_2 } from "../../../finance/handles.ts";
import { E8_2_5, E8_3, E8_3_3, E8_3_6_3, E8_3_8, E8_5_3, E8_5_5, E8_6_3, E8_6_5, E8_7_6, E8_7_7 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_4, E2_3_3 } from "../../../products/handles.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { ConnectionAdded, IntakeFinished, ItAgent, ItComplianceStatusComputation, ItRiskToleranceDecision, ObligationAdded, RiskEntryRequest } from "../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";

// APQC PCF 8.0, element 20707, name: "Develop IT compliance, risk, and security strategy"
// APQC PCF 8.0, element 20707, definition: "Ensuring that the organization effectively manages IT and cybersecurity risks by developing rules, standards, and strategies that safeguard the confidentiality, integrity, and availability of IT and OT assets. Establish compliance objectives, align with recognized cybersecurity frameworks, and integrate IT and OT risk management to create a unified approach."
// Ours, printed from the slots below, name: "Set the strategy for risk, security and compliance in company systems"
// Ours, printed from the slots below, definition: "Set the strategy for risk, security and compliance in company systems, so that the separate choices about risk, security and compliance in company systems pull the same way. The goal it serves is stated by the goal record and the obligation record. What stands in the way is stated by the risk record. The approach chosen is stated by the IT risk tolerance decision. What it chooses not to do is stated by the IT risk tolerance decision. Why it should work is stated by the obligation record and the industry anatomy record. Whether it works is seen from it compliance status, which activity 8.3.6.3 computes. It is settled, and changed, only by the decision rights record and the delegation record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the obligation, risk, industry anatomy, constraints, connection, configuration item, contract, money summary, people, policy, incident, service and continuity plan records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the control, request, org unit, decision rights and goal records. It records the IT risk tolerance decision. It raises a risk entry request."
export const e8_3_1: Element = {
  id: "8.3.1", level: 3, parent: E8_3,
  pcf_id: 20707,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: ItRiskToleranceDecision, words: "risk, security and compliance in company systems" }, {
    end: proposed([{ record: Goal }, { record: Obligation }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Obligation }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_3 }, TEMPLATE_DRAFT),
    settled_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItRiskToleranceDecision, type: "stored", place: "inside" },
    { record: RiskEntryRequest, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: OrgUnit, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
    { record: Goal, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Contract, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: People, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Incident, place: "inside" },
    { record: Service, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: ConnectionAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create a unified approach", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E2_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E8_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_5_3,"kind":"control"},{"to":E9_8_2,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E11_2_2,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
