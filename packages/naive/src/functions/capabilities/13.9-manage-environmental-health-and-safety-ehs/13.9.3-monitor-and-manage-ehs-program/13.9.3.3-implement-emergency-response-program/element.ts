import { E13_9_3, E13_9_3_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EhsPolicyDecision, EhsProcessRequest } from "../../../../shared/owed.ts";
import { EhsEvent } from "../../../../../records/types/ehs-event.record.ts";
import { EmergencyPlan } from "../../../../../records/types/emergency-plan.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 11196, name: "Implement emergency response program"
// APQC PCF 8.0, element 11196, definition: "Implementing a program for organizing, coordinating, and directing available resources to respond to the event. Conduct a risk assessment to identify potential emergency scenarios in order to create a program that ensures that resources are on hand--or quickly available--in case of emergencies."
// Ours, printed from the slots below, name: "Put in place the process for answering an emergency"
// Ours, printed from the slots below, definition: "Put in place the process for answering an emergency, so that answering an emergency comes out the same way each time, whoever does the work. What starts it is stated by the ehs event record. What it takes in is stated by nothing, because nothing written lists what must be at hand in an emergency. The steps are stated by an EHS process request that activity 13.9.3.3 raises and the process record. The rules it is held to are stated by the EHS policy decision and the obligation record. What comes out is stated by the ehs event record. Whether it goes right is seen from nothing, because drills are recorded only for the plans that keep the business running. Who answers for it is stated by the process record. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event and obligation records. It is held to the EHS policy record. The capabilities agent performs it. It writes the emergency plan record. It raises an EHS process request."
export const e13_9_3_3: Element = {
  id: "13.9.3.3", level: 4, parent: E13_9_3,
  pcf_id: 11196,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.59), content: proposed("put in place", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "answering an emergency" }, {
    start: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    uses: proposed({ none: "nothing written lists what must be at hand in an emergency" }, TEMPLATE_DRAFT),
    steps: proposed([{ request: EhsProcessRequest, raised_by: E13_9_3_3 }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ decision: EhsPolicyDecision }, { record: Obligation }], TEMPLATE_DRAFT),
    result: proposed({ record: EhsEvent }, TEMPLATE_DRAFT),
    watched: proposed({ none: "drills are recorded only for the plans that keep the business running" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: EhsProcessRequest, type: "stored", place: "inside" }, { record: EmergencyPlan, type: "stored", place: "inside" }],
  output_types: ["stored"],
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13_9_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to respond to the event", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
