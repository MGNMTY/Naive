// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7 } from "./handles.ts";
import { TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { WorkerTemplate } from "../../metamodel/head-nouns.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EmploymentContract = owed("employment-contract", "record-type", "the function views name it; its schema is not built");
const JobRequisition = owed("job-requisition", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10410, name: "Recruit, source, and select employees"
// APQC PCF 8.0, element 10410, definition: "Determining and handling employee requirements. Recruit or source the candidates as per the requirements. Screen and select the most appropriate candidates. Take care of the newly hired and re-hired employees. Maintain records of information for all applicants. Suggested KPIs"
// Ours, printed from the slots below, name: "Find and hire each worker in the roles the business needs to fill"
// Ours, printed from the slots below, definition: "Find and hire each worker in the roles the business needs to fill, so that the right person does the work of the roles the business needs to fill, is treated fairly and knows where they stand. Who they are is stated by the relationship record. The stage they are at is stated by the relationship record. What work they do is stated by the job requisition record. What they can do is stated by the relationship record. What they are promised is stated by the employment contract record. What they want next is stated by the relationship record. It starts when the team plan opens a person seat, a job requisition is approved, the founder seeks a cofounder, a candidate is accepted into the pool, a candidate is selected, a candidate enters the pool or a retention date passes. It reads the team plan, money summary, stakeholder profile, party, marketing brand, role, skill, meeting, compensation plan, ownership, budget, obligation and connection records. It is held to the internal terms, publication policy, decision rights, founder agreement, delegation and consent rule records, the rule that no record holds contact details and the rule that the selection tools are fixed before the first interview. The human capital agent performs it. It writes the job requisition, people, employment contract and relationship records. It records the selection decision. It raises a request to publish posting, a recruitment vendor request, an equity grant request, a founder agreement request and a request to provision access. It computes staffing alignment and channel yield."
export const e7_2: Element = {
  id: "7.2", level: 2, parent: E7,
  pcf_id: 10410,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("find and hire", TEMPLATE_DRAFT) },
  object: proposed(objectOf(WorkerTemplate, { of: JobRequisition, words: "the roles the business needs to fill" }, {
    who: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    stage: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    work: proposed({ record: JobRequisition }, TEMPLATE_DRAFT),
    able: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    terms: proposed({ record: EmploymentContract }, TEMPLATE_DRAFT),
    wants: proposed({ record: Relationship }, TEMPLATE_DRAFT),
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
