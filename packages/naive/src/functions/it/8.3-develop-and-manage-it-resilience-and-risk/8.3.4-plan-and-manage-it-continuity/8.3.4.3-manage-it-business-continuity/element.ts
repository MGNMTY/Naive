import { E8_3_4, E8_3_4_2, E8_3_4_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ContinuityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContinuityPlanRequest, ItAgent, ItContinuityGaps, ItContinuityGapsComputation } from "../../../../shared/owed.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { CrisisArrangement } from "../../../../../records/types/crisis-arrangement.record.ts";

// APQC PCF 8.0, element 20734, name: "Manage IT business continuity"
// APQC PCF 8.0, element 20734, definition: "Integrating the disciplines of Emergency Response, Crisis Management, Disaster Recovery (technology continuity) and Business Continuity for IT."
// Ours, printed from the slots below, name: "Manage the continuity of the whole business while its IT is down"
// Ours, printed from the slots below, definition: "Manage the continuity of the whole business while its IT is down, so that the whole business while its IT is down keeps going, or comes back in time, when something breaks. What must not stop is stated by the continuity plan record. What could stop it is stated by it continuity gaps, which activity 8.3.4.2 computes. How long it may stop is stated by the continuity plan record. How it is brought back is stated by a continuity plan request that activity 8.3.4.3 raises. It is set in motion by nothing, because no record names who may say that an IT recovery has begun. That it works is shown by the continuity plan record. It starts when the it continuity gaps record is written. It reads the it continuity gaps and continuity plan records. The IT agent performs it. It writes the crisis arrangement record. It raises a continuity plan request."
export const e8_3_4_3: Element = {
  id: "8.3.4.3", level: 4, parent: E8_3_4,
  pcf_id: 20734,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.64), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ContinuityTemplate, { of: ContinuityPlan, words: "the whole business while its IT is down" }, {
    vital: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    threats: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_2 }, TEMPLATE_DRAFT),
    time: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    way: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_4_3 }, TEMPLATE_DRAFT),
    declared_by: proposed({ none: "no record names who may say that an IT recovery has begun" }, TEMPLATE_DRAFT),
    tested: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContinuityPlanRequest, type: "stored", place: "inside" }, { record: CrisisArrangement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItContinuityGaps, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
