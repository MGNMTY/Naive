import { E8_3_2, E8_3_2_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItResilienceStrategyDecision, RiskEntryRequest, RiskTreatmentStatusComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";

// APQC PCF 8.0, element 20720, name: "Establish mitigation approaches for IT risks"
// APQC PCF 8.0, element 20720, definition: "Establishing activities to improve opportunities and lessen threats for IT."
// Ours, printed from the slots below, name: "Draw up the plan for making the most serious IT risks smaller"
// Ours, printed from the slots below, definition: "Draw up the plan for making the most serious IT risks smaller, so that those who work on making the most serious IT risks smaller reach one result by a date, and each knows their part. The result it is meant to reach is stated by the IT resilience strategy decision. The work that gets there is stated by a risk entry request that activity 8.3.2.4 raises. Who does each part is stated by the risk record. By when each part is done is stated by nothing, because a risk says when it is next reviewed, and not when its treatment is done. The money and hours it may use are stated by the spend register record. What it takes for granted is stated by nothing, because a risk names its treatment, and not what that treatment takes for granted. Whether it is on course is seen from risk treatment status, which activity 11.1.2.4 computes. It is approved only by the decision rights record. It starts when the IT resilience strategy decision is taken. It reads the risk, configuration item, spend register, IT resilience strategy, control and budget records. It is held to the decision rights record. The IT agent performs it. It writes the request and project records. It raises a risk entry request."
export const e8_3_2_4: Element = {
  id: "8.3.2.4", level: 4, parent: E8_3_2,
  pcf_id: 20720,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Risk, words: "making the most serious IT risks smaller" }, {
    result: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    work: proposed({ request: RiskEntryRequest, raised_by: E8_3_2_4 }, TEMPLATE_DRAFT),
    who: proposed({ record: Risk }, TEMPLATE_DRAFT),
    dates: proposed({ none: "a risk says when it is next reviewed, and not when its treatment is done" }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "a risk names its treatment, and not what that treatment takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: RiskTreatmentStatusComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskEntryRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ItResilienceStrategyDecision, place: "inside" },
    { record: Control, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and lessen threats for IT", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
