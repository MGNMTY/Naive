import { BUSINESS } from "../../../../core/element-id.ts";
import { E9_8, E9_8_2_1 } from "../../handles.ts";
import { E7_2_1 } from "../../../human-capital/handles.ts";
import { E3_5_4, E3_5_6, E3_5_7 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { Governance } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../products/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { ControlEffectivenessComputation, DecisionRightsChanged, FinanceAgent, IntakeFinished, RiskToleranceDecision, VenturePhaseMoved } from "../../../shared/owed.ts";
import { E1_3_5 } from "../../../strategy/handles.ts";
import { E4_2_3, E4_2_4, E4_3_2, E4_3_4, E4_4_3 } from "../../../supply-chain/handles.ts";
import { Board } from "../../../../records/types/board.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Values } from "../../../../records/types/values.record.ts";

// APQC PCF 8.0, element 10762, name: "Establish internal controls, policies, and procedures"
// APQC PCF 8.0, element 10762, definition: "Forming rules and regulations to ensure the achievement of effectiveness, proficiency of operations, and reliability of financial reporting."
// Ours, printed from the slots below, name: "Set up the governance of the checks that keep the books and the money right"
// Ours, printed from the slots below, definition: "Set up the governance of the checks that keep the books and the money right, so that decisions about the checks that keep the books and the money right are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the risk tolerance decision. Who holds each decision is stated by the decision rights record and the delegation record. Each decision is held to the policy record. Whether the rules are kept is seen from control effectiveness, which activity 9.8.2.1 computes. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the board, process, risk, values, people and obligation records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the control and policy records. It raises a request to establish the board and audit committee and a request to set process objectives, risks and risk tolerances."
export const e9_8_1: Element = {
  id: "9.8.1", level: 3, parent: E9_8,
  pcf_id: 10762,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: Control, words: "the checks that keep the books and the money right" }, {
    decisions: proposed({ decision: RiskToleranceDecision }, TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    watching: proposed({ computed: ControlEffectivenessComputation, from: E9_8_2_1 }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Board, place: "inside" },
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Values, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: OrgUnit, place: "inside" },
    { record: Control, place: "inside" },
    { record: Metric, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Request, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: VenturePhaseMoved },
    { kind: "event", ref: DecisionRightsChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the achievement of effectiveness", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E1_3_5,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E4_2_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E4_3_4,"kind":"control"},{"to":E4_4_3,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E7_2_1,"kind":"control"}], PAIRWISE_ARROWS, 1),
};
