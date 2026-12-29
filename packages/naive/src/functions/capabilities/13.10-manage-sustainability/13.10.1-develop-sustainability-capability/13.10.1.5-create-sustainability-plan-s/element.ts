import { E13_10_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, SustainabilityGoalsRequest, SustainabilityPolicyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ProjectStep } from "../../../../../records/types/project-step.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";

// APQC PCF 8.0, element 21597, name: "Create sustainability plan(s)"
// APQC PCF 8.0, element 21597, definition: "Creating sustainability plans. Develop and socialize sustainability plans for the organization, functional units, and support services. Ensure alignment to sustainability requirements, goals, and governance."
// Ours, printed from the slots below, name: "Draw up the plan for reaching the sustainability goals"
// Ours, printed from the slots below, definition: "Draw up the plan for reaching the sustainability goals, so that those who work on reaching the sustainability goals reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the project record. Who does each part is stated by the project record. By when each part is done is stated by the project record. The money and hours it may use are stated by the project record. What it takes for granted is stated by nothing, because the project has no field for what it takes for granted. Whether it is on course is seen from the project record. It is approved only by the decision rights record. It starts when the sustainability policy decision is taken. It reads the sustainability policy, sustainability goals and money summary records. It is held to the decision rights and publication policy records. The capabilities agent performs it. It writes the metric, metric reading, project, project stakeholder register and project step records."
export const e13_10_1_5: Element = {
  id: "13.10.1.5", level: 4, parent: E13_10_1,
  pcf_id: 21597,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Project, words: "reaching the sustainability goals" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: Project }, TEMPLATE_DRAFT),
    who: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the project has no field for what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Project }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: ProjectStep, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: SustainabilityPolicyDecision, place: "inside" },
    { record: SustainabilityGoalsRequest, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
