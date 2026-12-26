import { E8_1_3, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItServicePerformanceComputation, ItVisionDecision } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20619, name: "Define future IT services"
// APQC PCF 8.0, element 20619, definition: "Defining the expected demand and usage of information technology services to meet organization's future business goals. Gather necessary information about the processes, resource requirements, and structures pertaining to planned business growth."
// Ours, printed from the slots below, name: "Draw up the design of the IT services the business will need next"
// Ours, printed from the slots below, definition: "Draw up the design of the IT services the business will need next, so that whoever makes the IT services the business will need next knows what to make, and it does what it is for once made. What it must do is stated by the service record. Its parts, and how they fit, are stated by the service record and the configuration item record. How it behaves in use is stated by the it service level record. What it must stay within is stated by the constraints record and the architecture principle record. Why this was chosen is stated by the goal record and the IT vision decision. That it works is shown by it service performance, which activity 8.1.7.1 computes. It is approved only by the decision rights record. It starts when the IT service catalog changes or an IT service level changes. It reads the service and goal records. It is held to the publication policy record. The IT agent performs it. It writes the service record."
export const e8_1_3_2: Element = {
  id: "8.1.3.2", level: 4, parent: E8_1_3,
  pcf_id: 20619,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: Service, words: "the IT services the business will need next" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    behaves: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Constraints }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    why: proposed([{ record: Goal }, { decision: ItVisionDecision }], TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet organization 's future business goals", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
