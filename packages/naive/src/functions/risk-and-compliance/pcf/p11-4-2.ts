// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E11_4, E11_4_4 } from "./handles.ts";
import { E10_1_4 } from "../../assets/pcf/handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist } from "../../metamodel/derivations.ts";
import { PlanTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContinuityCoverageComputation = owed("continuity-coverage", "computation", "a computation with no module yet");
const RecoveryLimitsDecision = owed("recovery-limits", "decision", "a decision kind with no module yet", "recovery limits");
const RecoveryPrerequisitesRequest = owed("recovery-prerequisites", "request", "a request kind with no module yet", "recovery prerequisites");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DependencyChanged = owed("dependency-changed", "trigger", "an event with no module yet", "a dependency changes");
const RecoveryLimitsSet = owed("recovery-limits-set", "trigger", "an event with no module yet", "recovery limits are set");

// APQC PCF 8.0, element 11222, name: "Perform continuous business operations planning"
// APQC PCF 8.0, element 11222, definition: "Developing plans to ensure continuous business operations."
// Ours, printed from the slots below, name: "Write the plan for getting vital work going again after a disruption"
// Ours, printed from the slots below, definition: "Write the plan for getting vital work going again after a disruption, so that those who work on getting vital work going again after a disruption reach one result by a date, and each knows their part. The result it is meant to reach is stated by the recovery limits decision. The work that gets there is stated by the continuity plan record. Who does each part is stated by the continuity plan record. By when each part is done is stated by nothing, because the recovery limits hold for the whole recovery and no step has a time of its own. The money and hours it may use are stated by nothing, because the continuity plan holds no money or hours that a recovery may use. What it takes for granted is stated by the continuity plan record. Whether it is on course is seen from the exercise record and continuity coverage, which process 11.4.4 computes. It is approved only by the decision rights record. It starts when recovery limits are set or a dependency changes. It reads the continuity plan, connection, people and obligation records. The risk and compliance agent performs it. It writes the continuity plan record. It raises a recovery prerequisites request."
export const e11_4_2: Element = {
  id: "11.4.2", level: 3, parent: E11_4,
  pcf_id: 11222,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ContinuityPlan, words: "getting vital work going again after a disruption" }, {
    result: proposed({ decision: RecoveryLimitsDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    dates: proposed({ none: "the recovery limits hold for the whole recovery and no step has a time of its own" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the continuity plan holds no money or hours that a recovery may use" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    progress: proposed([{ record: Exercise }, { computed: ContinuityCoverageComputation, from: E11_4_4 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContinuityPlan, type: "stored", place: "inside" },
    { record: RecoveryPrerequisitesRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RecoveryLimitsSet },
    { kind: "event", ref: DependencyChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure continuous business operations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E10_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
