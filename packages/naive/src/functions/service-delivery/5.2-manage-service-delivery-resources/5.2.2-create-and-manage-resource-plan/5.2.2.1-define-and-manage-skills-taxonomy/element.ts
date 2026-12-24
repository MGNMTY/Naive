import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1_5, E5_2_2, E5_2_2_1 } from "../../../handles.ts";
import { ServiceDeliveryAgent, SkillGap, SkillGapComputation, SkillsTaxonomyRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";

// APQC PCF 8.0, element 20051, name: "Define and manage skills taxonomy"
// APQC PCF 8.0, element 20051, definition: "Analyzing the skills needed to perform services to be delivered. Classify and organize these skills requirements."
// Ours, printed from the slots below, name: "Define the classification of skills that the services offered call for"
// Ours, printed from the slots below, definition: "Define the classification of skills that the services offered call for, so that two people put the same skills that the services offered call for in the same group. The groups are stated by the skill record. Which group is part of which is stated by nothing, because a skill record names no wider skill that it is part of. What puts a thing in a group is stated by the skill record. Who relies on it is stated by the service offer record and skill gap, which activity 5.2.1.5 computes. It is changed only by a skills taxonomy request that activity 5.2.2.1 raises and the decision rights record. It starts when the service demand changes, the assignments of a service engagement change or the weekly review falls due. It reads the skill gap record. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a skills taxonomy request."
export const e5_2_2_1: Element = {
  id: "5.2.2.1", level: 4, parent: E5_2_2,
  pcf_id: 20051,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ClassificationTemplate, { of: Skill, words: "skills that the services offered call for" }, {
    groups: proposed({ record: Skill }, TEMPLATE_DRAFT),
    order: proposed({ none: "a skill record names no wider skill that it is part of" }, TEMPLATE_DRAFT),
    test: proposed({ record: Skill }, TEMPLATE_DRAFT),
    used_by: proposed([{ record: ServiceOffer }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    changed_by: proposed([{ request: SkillsTaxonomyRequest, raised_by: E5_2_2_1 }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SkillsTaxonomyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SkillGap, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
