import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_3, E8_3_4_2, E8_3_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3 } from "../../../service-delivery/handles.ts";
import { ItAgent, ItContinuityGapsComputation, ItResilienceStrategyDecision, RiskEntryRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";

const ItRiskToleranceDecided = owed("it-risk-tolerance-decided", "trigger", "an event with no module yet", "the IT risk tolerance is decided");
const CriticalServiceAdded = owed("critical-service-added", "trigger", "an event with no module yet", "a critical service is added");

// APQC PCF 8.0, element 20716, name: "Develop IT resilience strategy"
// APQC PCF 8.0, element 20716, definition: "Developing resilience strategies across IT and cybersecurity functions to proactively avoid risks and disruptions. Identify critical risks, prioritize them based on business needs, and establish mitigation approaches to ensure the organization’s ability to adapt and recover from cyber and IT-related threats."
// Ours, printed from the slots below, name: "Set the strategy for how IT services withstand trouble"
// Ours, printed from the slots below, definition: "Set the strategy for how IT services withstand trouble, so that the separate choices about how IT services withstand trouble pull the same way. The goal it serves is stated by the service level record. What stands in the way is stated by the risk record. The approach chosen is stated by the IT resilience strategy decision. What it chooses not to do is stated by the IT resilience strategy decision. Why it should work is stated by the configuration item record and the spend register record. Whether it works is seen from it continuity gaps, which activity 8.3.4.2 computes. It is settled, and changed, only by the decision rights record. It starts when the IT risk tolerance is decided or a critical service is added. It reads the risk, service, service level, configuration item, spend register, control and budget records. It is held to the decision rights record. The IT agent performs it. It writes the request, project and ranking records. It records the IT resilience strategy decision. It raises a risk entry request."
export const e8_3_2: Element = {
  id: "8.3.2", level: 3, parent: E8_3,
  pcf_id: 20716,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: ItResilienceStrategyDecision, words: "how IT services withstand trouble" }, {
    end: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ConfigurationItem }, { record: SpendRegister }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItResilienceStrategyDecision, type: "stored", place: "inside" },
    { record: RiskEntryRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Control, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ItRiskToleranceDecided },
    { kind: "event", ref: CriticalServiceAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the organization ’s ability to adapt", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
