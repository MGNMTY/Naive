import { E8_2_4, E8_2_4_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItPerformanceComputation, ServiceManagementStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

// APQC PCF 8.0, element 20678, name: "Establish IT service management framework"
// APQC PCF 8.0, element 20678, definition: "Create a layered structure for IT service management framework ensuring right processes, people, and technology are in place to meet business goals."
// Ours, printed from the slots below, name: "Choose the design of the way IT services are run"
// Ours, printed from the slots below, definition: "Choose the design of the way IT services are run, so that whoever makes the way IT services are run knows what to make, and it does what it is for once made. What it must do is stated by the goal record. Its parts, and how they fit, are stated by the service management strategy decision and the process record. How it behaves in use is stated by the process record. What it must stay within is stated by the service management strategy decision. Why this was chosen is stated by the service management strategy decision. That it works is shown by it performance, which activity 8.2.4.7 computes. It is approved only by the decision rights record. It starts when the goal record is written or the service record is written. It reads the process, goal, service and people records. It is held to the decision rights record. The founder performs it. It writes the request record. It records the service management strategy decision."
export const e8_2_4_4: Element = {
  id: "8.2.4.4", level: 4, parent: E8_2_4,
  pcf_id: 20678,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ServiceManagementStrategyDecision, words: "the way IT services are run" }, {
    does: proposed({ record: Goal }, TEMPLATE_DRAFT),
    made_of: proposed([{ decision: ServiceManagementStrategyDecision }, { record: Process }], TEMPLATE_DRAFT),
    behaves: proposed({ record: Process }, TEMPLATE_DRAFT),
    limits: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    why: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ItPerformanceComputation, from: E8_2_4_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceManagementStrategyDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet business goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
