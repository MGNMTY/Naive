import { E13, E13_8_1 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { AnalysisReportDocument, AnalyticsProjectRequest } from "../../shared/owed.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { PreRegistration } from "../../../records/types/pre-registration.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20959, name: "Develop, manage, and deliver analytics"
// APQC PCF 8.0, element 20959, definition: "Creating new and improving existing analytical capabilities to enhance data management pipeline."
// Ours, printed from the slots below, name: "Run the process for answering a question with data"
// Ours, printed from the slots below, definition: "Run the process for answering a question with data, so that answering a question with data comes out the same way each time, whoever does the work. What starts it is stated by an analytics project request that process 13.8.1 raises. What it takes in is stated by the connection record and the venture data model record. The steps are stated by the project record. The rules it is held to are stated by the pre registration record. What comes out is stated by the analysis report record. Whether it goes right is seen from the project record. Who answers for it is stated by the project record. It starts when a stakeholder asks a question that the records cannot answer directly, the analytics project is accepted, the scope of the analytics project is set, the data set is collected, the data set is prepared, the analysis result is ready, the analytic model is built, the review sends the analytic model back, the analytic model is accepted or the analysis report shows a shortcoming. It reads the strategic initiative, pre registration, connection, bet, venture data model, goal, process and postmortem records. It is held to the pre-registration rule, consent rule and publication policy records. The capabilities agent performs it. It writes the project, data set, analysis result and performance assessment records. It records the model accepted decision. It raises an analytics project request, a project scope request, a request to add or revise bet and a remedial action request. It computes analytic model. It compiles analysis report."
export const e13_8: Element = {
  id: "13.8", level: 2, parent: E13,
  pcf_id: 20959,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.62), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Project, words: "answering a question with data" }, {
    start: proposed({ request: AnalyticsProjectRequest, raised_by: E13_8_1 }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Connection }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    steps: proposed({ record: Project }, TEMPLATE_DRAFT),
    rules: proposed({ record: PreRegistration }, TEMPLATE_DRAFT),
    result: proposed({ record: AnalysisReportDocument }, TEMPLATE_DRAFT),
    watched: proposed({ record: Project }, TEMPLATE_DRAFT),
    owner: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
