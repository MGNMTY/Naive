import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { E7_1_2, E7_7_8 } from "../../../human-capital/handles.ts";
import { E3_3_3 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ForecastTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_2, E5_2_1_2, E5_2_1_5, E5_2_1_8, E5_2_2 } from "../../handles.ts";
import { AgreedDemandDecision, FunctionSwitchControl, ResourceForecastAccuracy, ResourceForecastAccuracyComputation, ServiceDeliveryAgent, ServiceDemand, ServiceDemandComputation, ServiceDemandLinesInTheForecastRequest, SkillGap, SkillGapComputation, WeeklyReviewDue } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceRun } from "../../../../records/types/service-run.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const OpportunityStageChanged = owed("opportunity-stage-changed", "trigger", "an event with no module yet", "an opportunity changes stage");
const ServiceEngagementSigned = owed("service-engagement-signed", "trigger", "an event with no module yet", "a service engagement is signed");
const ServiceEngagementClosed = owed("service-engagement-closed", "trigger", "an event with no module yet", "a service engagement is closed");

// APQC PCF 8.0, element 20041, name: "Manage service delivery resource demand"
// APQC PCF 8.0, element 20041, definition: "Ensuring necessary resources are maintained through monitoring pipeline, developing forecasts, and collaborating with customers. Determine skills needed for service deliver and forecast customer orders. Monitor forecasted orders and modify if where needed. Measure forecast accuracy."
// Ours, printed from the slots below, name: "Manage the forecast of demand for delivery work and skills"
// Ours, printed from the slots below, definition: "Manage the forecast of demand for delivery work and skills, so that the business prepares for the demand for delivery work and skills it is likely to see, and learns how far off it was. What is expected is stated by service demand, which activity 5.2.1.2 computes, skill gap, which activity 5.2.1.5 computes and the agreed demand decision. The period it is for is stated by the forecast record. It is worked out from the opportunity record, the service engagement record and the service run record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because no record says how sure the expected amount of work is. How far off it turned out is seen from resource forecast accuracy, which activity 5.2.1.8 computes. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the opportunity, service offer, service engagement, service run, skill, people, forecast and relationship records. It is held to the function switch and decision rights records. The service delivery agent performs it. It records the agreed demand decision. It raises a service demand lines in the forecast request. It computes service demand, skill gap and resource forecast accuracy."
export const e5_2_1: Element = {
  id: "5.2.1", level: 3, parent: E5_2,
  pcf_id: 20041,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: ServiceOffer, words: "demand for delivery work and skills" }, {
    figure: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { computed: SkillGapComputation, from: E5_2_1_5 }, { decision: AgreedDemandDecision }], TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the expected amount of work is" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceDemand, type: "computed", place: "inside", by: ServiceDemandComputation },
    { record: SkillGap, type: "computed", place: "inside", by: SkillGapComputation },
    { record: ResourceForecastAccuracy, type: "computed", place: "inside", by: ResourceForecastAccuracyComputation },
    { record: AgreedDemandDecision, type: "stored", place: "inside" },
    { record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: WeeklyReviewDue },
    { kind: "event", ref: OpportunityStageChanged },
    { kind: "event", ref: ServiceEngagementSigned },
    { kind: "event", ref: ServiceEngagementClosed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E3_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
