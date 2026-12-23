// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_4_3_4, E13_4_4_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ChangeTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ProjectStakeholderRegister } from "../../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChangeAdoptionComputation = owed("change-adoption", "computation", "a computation with no module yet");
const SustainedPerformanceComputation = owed("sustained-performance", "computation", "a computation with no module yet");
const ChangePlan = owed("change-plan", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11074, name: "Manage change"
// APQC PCF 8.0, element 11074, definition: "Planning, designing, and implementing the change. Ensure improvement in the change process. Suggested KPI"
// Ours, printed from the slots below, name: "Manage each change to how the business works"
// Ours, printed from the slots below, definition: "Manage each change to how the business works, so that how the business works is altered on purpose, and what depended on the old way still works. What is altered is stated by the change plan record. Why it is made is stated by the change plan record. Whom and what it touches is stated by the change plan record and the project stakeholder register record. What could go wrong is stated by the risk record and the change plan record. How it is undone is stated by nothing, because the change plan holds no way back to the old way of working. It is approved only by the decision rights record. That it took hold is shown by change adoption, which activity 13.4.3.4 computes and sustained performance, which activity 13.4.4.1 computes. It starts when a request for change arrives, a process is redesigned, a project of kind process change is opened, the change plan is accepted, the design in the change plan is accepted, adoption of a change is reached or a review date in the change plan arrives. It reads the people, team plan, goal, risk, strategic initiative, project, budget, process, connection, metric reading and postmortem records. It is held to the decision rights record. The capabilities agent performs it. It writes the project stakeholder register, metric and change plan records. It raises a request to register risk, a training and roles request, a change budget request, a request to revise process, an IT change request, a role transition request and a lesson learned request. It computes change adoption and sustained performance. It compiles change report."
export const e13_4: Element = {
  id: "13.4", level: 2, parent: E13,
  pcf_id: 11074,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: ChangePlan, words: "how the business works" }, {
    from_to: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    reason: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    touches: proposed([{ record: ChangePlan }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    risk: proposed([{ record: Risk }, { record: ChangePlan }], TEMPLATE_DRAFT),
    back: proposed({ none: "the change plan holds no way back to the old way of working" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed([{ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, { computed: SustainedPerformanceComputation, from: E13_4_4_1 }], TEMPLATE_DRAFT),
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
