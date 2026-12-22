// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_4_1, E13_8, E13_8_1, E13_8_2 } from "./handles.ts";
import { E9_1_2, E9_4_1 } from "../../finance/pcf/handles.ts";
import { E8_2_2 } from "../../it/pcf/handles.ts";
import { E5_1_2, E5_2_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_2, E1_3_1, E1_3_4 } from "../../strategy/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ProjectTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ModelAcceptedDecision = owed("model-accepted", "decision", "a decision kind with no module yet", "model accepted");
const AnalyticsProjectRequest = owed("analytics-project", "request", "a request kind with no module yet", "analytics project");
const ProjectScopeRequest = owed("project-scope", "request", "a request kind with no module yet", "project scope");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AnalyticsProjectAccepted = owed("analytics-project-accepted", "trigger", "an event with no module yet", "the analytics project is accepted");

// APQC PCF 8.0, element 21460, name: "Scope analytics project"
// APQC PCF 8.0, element 21460, definition: "Determining the size and scale of the project based upon the collected information and analytics."
// Ours, printed from the slots below, name: "Scope the project for answering one question with data"
// Ours, printed from the slots below, definition: "Scope the project for answering one question with data, so that answering one question with data is finished once, on time, for what was agreed. What it makes is stated by an analytics project request that process 13.8.1 raises. What is in it and out of it is stated by a project scope request that process 13.8.2 raises. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record. What could stop it is stated by nothing, because the project has no field for what could stop it. The result is accepted only by the model accepted decision. It starts when the analytics project is accepted. It reads the project, connection and venture data model records. The capabilities agent performs it. It raises a project scope request."
export const e13_8_2: Element = {
  id: "13.8.2", level: 3, parent: E13_8,
  pcf_id: 21460,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("scope", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "answering one question with data" }, {
    result: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    scope: proposed({ request: ProjectScopeRequest, raised_by: E13_8_2 }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed({ record: Project }, TEMPLATE_DRAFT),
    risks: proposed({ none: "the project has no field for what could stop it" }, TEMPLATE_DRAFT),
    accepted_by: proposed({ decision: ModelAcceptedDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectScopeRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Connection, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticsProjectAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_4_1,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E8_2_2,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
