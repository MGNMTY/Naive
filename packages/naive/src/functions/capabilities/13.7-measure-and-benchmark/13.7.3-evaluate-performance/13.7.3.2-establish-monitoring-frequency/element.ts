import { E13_7_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";

// APQC PCF 8.0, element 10271, name: "Establish monitoring frequency"
// APQC PCF 8.0, element 10271, definition: "Deciding on the appropriate amount of supervisions that are needed to effectively assess the performance of business plans."
// Ours, printed from the slots below, name: "Set the schedule for taking each reading"
// Ours, printed from the slots below, definition: "Set the schedule for taking each reading, so that everyone and everything taking each reading needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the metric record. When each item starts and ends is stated by the metric record. Who and what each item needs is stated by the metric record. What must come before what is stated by nothing, because a reading does not wait for another one. What gives way when two collide is stated by nothing, because readings do not compete for the same time. An item is moved only by the decision rights record. It starts when a measure's frequency comes due. It reads the metric record. The capabilities agent performs it. It writes the metric record."
export const e13_7_3_2: Element = {
  id: "13.7.3.2", level: 4, parent: E13_7_3,
  pcf_id: 10271,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Metric, words: "taking each reading" }, {
    items: proposed({ record: Metric }, TEMPLATE_DRAFT),
    times: proposed({ record: Metric }, TEMPLATE_DRAFT),
    uses: proposed({ record: Metric }, TEMPLATE_DRAFT),
    order: proposed({ none: "a reading does not wait for another one" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "readings do not compete for the same time" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Metric, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
