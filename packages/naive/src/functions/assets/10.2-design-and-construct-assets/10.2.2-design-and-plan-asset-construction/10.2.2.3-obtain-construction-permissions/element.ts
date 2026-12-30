import { E10_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BuildingCodesControl, Founder } from "../../../../shared/owed.ts";
import { ConstructionPlan } from "../../../../../records/types/construction-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";

// APQC PCF 8.0, element 19221, name: "Obtain construction permissions"
// APQC PCF 8.0, element 19221, definition: "Gathering the required permits for construction from the proper jurisdiction. This may include inspections during and after construction to verify that the new asset meets all national, regional, and local codes."
// Ours, printed from the slots below, name: "Make each request for permission to build"
// Ours, printed from the slots below, definition: "Make each request for permission to build, so that whoever asks for permission to build gets a fair answer in time. Who asks is stated by the permit record. What is asked is stated by the permit record. What entitles them to it is stated by the construction plan record. Who may answer it is stated by the permit record. By when it is answered is stated by nothing, because a permit says when it was issued, and not by when the authority must answer. The answer, and why, is stated by the permit record. It starts when the construction plan record is written. It reads the construction plan and lease records. It is held to the building codes and the permits the authority sets and decision rights records. The founder performs it. It writes the permit record."
export const e10_2_2_3: Element = {
  id: "10.2.2.3", level: 4, parent: E10_2_2,
  pcf_id: 19221,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.51), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Permit, words: "permission to build" }, {
    asker: proposed({ record: Permit }, TEMPLATE_DRAFT),
    asked: proposed({ record: Permit }, TEMPLATE_DRAFT),
    entitled: proposed({ record: ConstructionPlan }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Permit }, TEMPLATE_DRAFT),
    due: proposed({ none: "a permit says when it was issued, and not by when the authority must answer" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Permit }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Permit, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConstructionPlan, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: BuildingCodesControl, source: E10_2_2 },
    { ref: DecisionRights, source: E10_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
