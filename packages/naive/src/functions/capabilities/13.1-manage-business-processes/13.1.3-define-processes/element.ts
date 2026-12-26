import { BUSINESS } from "../../../../core/element-id.ts";
import { E13, E13_1, E13_1_5 } from "../../handles.ts";
import { E8_2_1 } from "../../../it/handles.ts";
import { E3_5_4, E3_5_6 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../service-delivery/handles.ts";
import { CapabilitiesAgent, GovernanceApproachDecision, QualityPlan } from "../../../shared/owed.ts";
import { E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ElementRetirement } from "../../../../records/types/element-retirement.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../records/types/quality-characteristic.record.ts";

const ProcessAdopted = owed("process-adopted", "trigger", "an event with no module yet", "a process is adopted");
const FrameworkAmendmentAccepted = owed("framework-amendment-accepted", "trigger", "an event with no module yet", "an amendment to the process framework is accepted");
const ProcessRevisionRequested = owed("process-revision-requested", "trigger", "a request with no module yet", "a request to revise a process arrives");

// APQC PCF 8.0, element 16387, name: "Define processes"
// APQC PCF 8.0, element 16387, definition: "Outlining and establishing the business processes of the organization. Scope, analyze, map, and publish processes for the employees who may require it."
// Ours, printed from the slots below, name: "Define the process for each kind of work the business takes on"
// Ours, printed from the slots below, definition: "Define the process for each kind of work the business takes on, so that each kind of work the business takes on comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the quality plan record and the governance approach decision. What comes out is stated by the process record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when a process is adopted, an amendment to the process framework is accepted or a request to revise a process arrives. It reads the process, element retirement, quality characteristic, quality plan, knowledge article and benchmark comparison records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the process and performance assessment records."
export const e13_1_3: Element = {
  id: "13.1.3", level: 3, parent: E13_1,
  pcf_id: 16387,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "each kind of work the business takes on" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: QualityPlan }, { decision: GovernanceApproachDecision }], TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed({ record: Process }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }, { record: PerformanceAssessment, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: GovernanceApproachDecision, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProcessAdopted },
    { kind: "event", ref: FrameworkAmendmentAccepted },
    { kind: "request", ref: ProcessRevisionRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E8_2_1,"kind":"input"},{"to":E13_1_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
