import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1_4, E10_4_11, E10_4_4, E10_4_7 } from "../../../assets/handles.ts";
import { E13_10, E13_2_1, E13_9_3 } from "../../handles.ts";
import { E3_3_7 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_2, E2_3_1, E2_3_3 } from "../../../products/handles.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { CapabilitiesAgent, DisclosureObligationsRequest, LongTermStrategy, SustainabilityPolicyDecision } from "../../../shared/owed.ts";
import { E4_1_1, E4_2_1, E4_2_3, E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { ProjectStep } from "../../../../records/types/project-step.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { MaterialTopic } from "../../../../records/types/material-topic.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Project } from "../../../../records/types/project.record.ts";

const SustainabilityStrategyAccepted = owed("sustainability-strategy-accepted", "trigger", "an event with no module yet", "Strategy's sustainability strategy is accepted");
const DisclosureDutyArisen = owed("disclosure-duty-arisen", "trigger", "an event with no module yet", "a disclosure duty arises");

// APQC PCF 8.0, element 21589, name: "Develop sustainability capability"
// APQC PCF 8.0, element 21589, definition: "Developing sustainability (ESG) capabilities for the organization. Understand and communicate legal, regulatory, and social/environmental requirements. Establish policies, objectives, guidelines and approaches for ESG efforts and reporting."
// Ours, printed from the slots below, name: "Develop the capability for meeting sustainability duties and goals"
// Ours, printed from the slots below, definition: "Develop the capability for meeting sustainability duties and goals, so that the business can do what meeting sustainability duties and goals asks of it when it is needed. What it lets the business do is stated by the sustainability policy decision. How well it can do it today is stated by the metric reading record. How well it needs to is stated by the obligation record and the goal record. It rests on the project record and the metric record. What the shortfall costs is stated by nothing, because nobody has put a price on falling short of these duties and goals. Who answers for it is stated by the sustainability policy decision. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy, goal, obligation, supplier, relationship and money summary records. It is held to the decision rights and publication policy records. The capabilities agent performs it. It writes the request, project, metric, project step, material topic, process, metric reading and project stakeholder register records. It records the sustainability policy decision. It raises a disclosure obligations request."
export const e13_10_1: Element = {
  id: "13.10.1", level: 3, parent: E13_10,
  pcf_id: 21589,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: Metric, words: "meeting sustainability duties and goals" }, {
    does: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    level: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    needed: proposed([{ record: Obligation }, { record: Goal }], TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Project }, { record: Metric }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "nobody has put a price on falling short of these duties and goals" }, TEMPLATE_DRAFT),
    owner: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DisclosureObligationsRequest, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: ProjectStep, type: "stored", place: "inside" },
    { record: MaterialTopic, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SustainabilityStrategyAccepted },
    { kind: "event", ref: DisclosureDutyArisen },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E10_4_7,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E4_2_1,"kind":"control"},{"to":E2_1_2,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_3_7,"kind":"control"},{"to":E4_1_1,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E10_4_4,"kind":"control"},{"to":E13_2_1,"kind":"control"},{"to":E13_9_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
