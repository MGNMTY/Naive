import { E13_4_4, E13_4_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan, SustainedPerformance, SustainedPerformanceComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../../records/types/process-improvement.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

const ChangedProcessFellBack = owed("changed-process-fell-back", "trigger", "an event with no module yet", "performance falls back after a change");

// APQC PCF 8.0, element 11166, name: "Take corrective action as necessary"
// APQC PCF 8.0, element 11166, definition: "Implement corrective action to adjust the re-engineered processes for maximizing the desired impact. Adjust business processes and systems to implement the desired change."
// Ours, printed from the slots below, name: "Put right each issue with an improvement that is slipping back"
// Ours, printed from the slots below, definition: "Put right each issue with an improvement that is slipping back, so that what has gone wrong with an improvement that is slipping back is put right, and does not come back. What went wrong is stated by sustained performance, which activity 13.4.4.1 computes. Whom it harms, and how badly, is stated by the postmortem record. Why it happened is stated by the postmortem record. What puts it right is stated by the change plan record. Who answers for it is stated by the postmortem record and the change plan record. That it is over is shown by sustained performance, which activity 13.4.4.1 computes. It starts when performance falls back after a change. It reads the organizational change, change plan, sustained performance and postmortem records. The capabilities agent performs it. It writes the process, process improvement and request records."
export const e13_4_4_3: Element = {
  id: "13.4.4.3", level: 4, parent: E13_4_4,
  pcf_id: 11166,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("put right", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ChangePlan, words: "an improvement that is slipping back" }, {
    what: proposed({ computed: SustainedPerformanceComputation, from: E13_4_4_1 }, TEMPLATE_DRAFT),
    harmed: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    cause: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    fix: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Postmortem }, { record: ChangePlan }], TEMPLATE_DRAFT),
    closed_when: proposed({ computed: SustainedPerformanceComputation, from: E13_4_4_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Process, type: "stored", place: "inside" },
    { record: ProcessImprovement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: SustainedPerformance, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: ChangedProcessFellBack }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to adjust the re - engineered processes for maximizing the desired impact", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
