import { E8_3_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { ChangeControlConformance, ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Exercise } from "../../../../../records/types/exercise.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20750, name: "Conduct IT resilience improvement projects"
// APQC PCF 8.0, element 20750, definition: "Conducting projects to improve the strategy and process for rapidly adapting to any threat in IT."
// Ours, printed from the slots below, name: "Carry out the project for making IT harder to knock out"
// Ours, printed from the slots below, definition: "Carry out the project for making IT harder to knock out, so that making IT harder to knock out is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan, change control conformance, connection, exercise and incident records. The IT agent performs it. It writes the project and request records."
export const e8_3_7_1: Element = {
  id: "8.3.7.1", level: 4, parent: E8_3_7,
  pcf_id: 20750,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "making IT harder to knock out" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: ChangeControlConformance, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Exercise, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve the strategy and process for rapidly adapting to any threat in IT", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
