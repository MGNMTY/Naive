import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BusinessModelGovernanceDecision, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_4_2 } from "../../../handles.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";

// APQC PCF 8.0, element 20951, name: "Establish business model maintenance parameters"
// APQC PCF 8.0, element 20951, definition: "Determining the timeline, procedures and responsibilities for reviewing the business model and for updating it to best serve the organization."
// Ours, printed from the slots below, name: "Set the schedule for reviewing the business model"
// Ours, printed from the slots below, definition: "Set the schedule for reviewing the business model, so that everyone and everything reviewing the business model needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the business model record. When each item starts and ends is stated by the business model record. Who and what each item needs is stated by the role record. What must come before what is stated by the business model governance decision. What gives way when two collide is stated by nothing, because no record says what gives way when a review clashes with other work. An item is moved only by the business model governance decision. It starts when feedback arrives or the business model review set by its maintenance parameters falls due. It reads the business model record. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_2_1: Element = {
  id: "1.4.2.1", level: 4, parent: E1_4_2,
  pcf_id: 20951,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: BusinessModel, words: "reviewing the business model" }, {
    items: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    times: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    uses: proposed({ record: Role }, TEMPLATE_DRAFT),
    order: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says what gives way when a review clashes with other work" }, TEMPLATE_DRAFT),
    changed_by: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BusinessModel, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
