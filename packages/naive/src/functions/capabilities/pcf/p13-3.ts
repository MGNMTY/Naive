// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_3_2_1_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { CapabilityTemplate } from "../../metamodel/head-nouns.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const QualityEvaluationComputation = owed("quality-evaluation", "computation", "a computation with no module yet");
const QualityPlan = owed("quality-plan", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 17471, name: "Manage enterprise quality"
// APQC PCF 8.0, element 17471, definition: "Managing organizational attributes that are closely associated with the quality of output. Determine the quality requirements. Evaluate the correspondence between the quality performance and requirements. Manage non-conformance activities. Ensure implementation and maintenance of the enterprise quality management system."
// Ours, printed from the slots below, name: "Manage the capability for turning out good work every time"
// Ours, printed from the slots below, definition: "Manage the capability for turning out good work every time, so that the business can do what turning out good work every time asks of it when it is needed. What it lets the business do is stated by the quality plan record. How well it can do it today is stated by quality evaluation, which task 13.3.2.1.1 computes. How well it needs to is stated by the requirement record and the obligation record. It rests on the process record, the skill record and the people record. What the shortfall costs is stated by the postmortem record. Who answers for it is stated by the quality plan record. It starts when a process is published, a requirement is accepted in Products, support cases on one product cross a line, a sample in the sampling plan falls due, a release is deployed, a test result is found non-conforming, an incident is closed, an EHS event happens, a customer escalation is raised, the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the requirement, product, process, ehs event, support case, bug, metric reading, obligation and goal records. It is held to the quality plan, values and decision rights records and the rule that a cause is a condition and never a person. The capabilities agent performs it. It writes the metric, postmortem and quality plan records. It records the disposition of a test result decision. It raises a product requirement request, a corrective action request, a request to revise process and a quality support request. It computes quality evaluation and eqms assessment."
export const e13_3: Element = {
  id: "13.3", level: 2, parent: E13,
  pcf_id: 17471,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: QualityPlan, words: "turning out good work every time" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    level: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
    needed: proposed([{ record: Requirement }, { record: Obligation }], TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Process }, { record: Skill }, { record: People }], TEMPLATE_DRAFT),
    shortfall: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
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
