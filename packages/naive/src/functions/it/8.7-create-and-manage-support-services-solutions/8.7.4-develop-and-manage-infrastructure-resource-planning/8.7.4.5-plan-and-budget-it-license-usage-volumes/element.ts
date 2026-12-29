import { E8_7_4, E8_7_4_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetRequest, ItAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";

// APQC PCF 8.0, element 20893, name: "Plan and budget IT license usage volumes"
// APQC PCF 8.0, element 20893, definition: "Creating a plan associated with usage volumes of IT licenses. Develop a framework to govern the licensing of an IT services along with identified usage volumes. Determine the amount of investment in IT license usage volumes and how would the license volumes be financed."
// Ours, printed from the slots below, name: "Plan and request the budget for software licences"
// Ours, printed from the slots below, definition: "Plan and request the budget for software licences, so that what is spent on software licences is decided before it is spent. What the money is for is stated by the configuration item record. How much is stated by a budget request that activity 8.7.4.5 raises. The period it covers is stated by the budget record. What has been spent is seen from the spend register record. What follows when it is overspent is stated by nothing, because no record says what follows when licences cost more than planned. It is approved, and changed, only by the decision rights record. It starts when infrastructure capacity crosses a line or the budget cycle starts. It reads the configuration item, spend register, budget, team plan and metric reading records. It is held to the decision rights record. The IT agent performs it. It writes the forecast and request records. It raises a budget request."
export const e8_7_4_5: Element = {
  id: "8.7.4.5", level: 4, parent: E8_7_4,
  pcf_id: 20893,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("plan and request", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: ConfigurationItem, words: "software licences" }, {
    for: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    amount: proposed({ request: BudgetRequest, raised_by: E8_7_4_5 }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    over: proposed({ none: "no record says what follows when licences cost more than planned" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BudgetRequest, type: "stored", place: "inside" },
    { record: Forecast, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
