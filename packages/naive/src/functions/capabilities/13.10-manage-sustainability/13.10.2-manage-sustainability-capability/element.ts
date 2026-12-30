import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_10, E13_10_2_1 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, PeriodEnded, SustainabilityPolicyDecision, SustainabilityStatementDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStep } from "../../../../records/types/project-step.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";

const SustainabilityQuestionAsked = owed("sustainability-question-asked", "trigger", "a request with no module yet", "a stakeholder asks about sustainability");

// APQC PCF 8.0, element 21598, name: "Manage sustainability capability"
// APQC PCF 8.0, element 21598, definition: "Managing sustainability across the organization. Provide training, support, reporting, and oversight to the distributed sustainability efforts across functional units and support services."
// Ours, printed from the slots below, name: "Run the program for sustainability work across the business"
// Ours, printed from the slots below, definition: "Run the program for sustainability work across the business, so that the separate work on sustainability work across the business adds up to one lasting benefit. The benefit it serves is stated by the goal record and the sustainability policy decision. The work it holds together is stated by the request record that activity 13.10.2.1 writes and the project record. Who takes part is stated by nothing, because nothing written says which teams take part and how they join. The rules it runs by are stated by the sustainability policy decision. The money it may use is stated by the money summary record. Whether the benefit comes is seen from the sustainability statement record. It is changed or ended only by the decision rights record. It starts when a period ends or a stakeholder asks about sustainability. It reads the metric reading, relationship and money summary records. It is held to the publication policy record. The capabilities agent performs it. It writes the request, project, project step, project stakeholder register and metric reading records. It compiles sustainability statement."
export const e13_10_2: Element = {
  id: "13.10.2", level: 3, parent: E13_10,
  pcf_id: 21598,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Project, words: "sustainability work across the business" }, {
    benefit: proposed([{ record: Goal }, { decision: SustainabilityPolicyDecision }], TEMPLATE_DRAFT),
    work: proposed([{ record: Request, writer: E13_10_2_1 }, { record: Project }], TEMPLATE_DRAFT),
    members: proposed({ none: "nothing written says which teams take part and how they join" }, TEMPLATE_DRAFT),
    rules: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
    progress: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SustainabilityStatementDocument, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStep, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "request", ref: SustainabilityQuestionAsked },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
