import { E13_4_1, E13_4_2_9 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate, ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11151, name: "Identify resources and develop measures"
// APQC PCF 8.0, element 11151, definition: "Recognizing the resource requirements, and developing measures for change. Identify the financial, material, human, and informational resources needed to successfully implement the change. Develop programs, campaigns, etc. for establishing the change within the organization."
// Ours, printed from the slots below, name: "List the resources for a change"
// Ours, printed from the slots below, definition: "List the resources for a change, so that the work of a change is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the change plan record. What is there is stated by the team plan record and the project record. When it is needed is stated by the change plan record. Where it comes from is stated by the team plan record and a request request that activity 13.4.2.9 raises. What it costs is stated by a request request that activity 13.4.2.9 raises. What happens when there is not enough is stated by nothing, because no record says what gives way when a change is short of people or money. Its other object is each metric of a change, so that how a change is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the organizational change record is written or the project record is written. It reads the organizational change, change plan, project, team plan and goal records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan and metric records."
export const e13_4_1_15: Element = {
  id: "13.4.1.15", level: 4, parent: E13_4_1,
  pcf_id: 11151,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("list", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: ChangePlan, words: "a change" }, {
    what: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    have: proposed([{ record: TeamPlan }, { record: Project }], TEMPLATE_DRAFT),
    when: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    from: proposed([{ record: TeamPlan }, { request: Request, raised_by: E13_4_2_9 }], TEMPLATE_DRAFT),
    cost: proposed({ request: Request, raised_by: E13_4_2_9 }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what gives way when a change is short of people or money" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(MetricTemplate, { of: Metric, words: "a change" }, {
      question: proposed({ record: Metric }, TEMPLATE_DRAFT),
      measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
      calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
      latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
      baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
      target: proposed({ record: Metric }, TEMPLATE_DRAFT),
      owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: Project, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
