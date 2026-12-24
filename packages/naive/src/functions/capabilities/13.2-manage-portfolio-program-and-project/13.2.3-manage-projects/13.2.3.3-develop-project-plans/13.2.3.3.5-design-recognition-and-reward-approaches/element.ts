import { E13_2_3_3, E13_2_3_3_5 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CompensationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, CompensationPlan, ProjectResourcesRequest } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 11127, name: "Design recognition and reward approaches"
// APQC PCF 8.0, element 11127, definition: "Creating a plan for recognizing and rewarding extraordinary performances within the business projects. Use incentives, bonuses, and certificates for recognition and rewarding purposes."
// Ours, printed from the slots below, name: "Design the compensation for outstanding work on a project"
// Ours, printed from the slots below, definition: "Design the compensation for outstanding work on a project, so that people are paid fairly and on time for outstanding work on a project, in a way the business can afford. Who receives it is stated by the people record. What is given, and how much, is stated by a project resources request that task 13.2.3.3.5 raises. What earns it is stated by the project record. The rule that sets it is stated by the compensation plan record. When it is given is stated by nothing, because no record says when a reward for project work is given. It is approved only by the decision rights record. It starts when the project record is written. It reads the project and people records. It is held to the portfolio governance record. The capabilities agent performs it. It raises a project resources request."
export const e13_2_3_3_5: Element = {
  id: "13.2.3.3.5", level: 5, parent: E13_2_3_3,
  pcf_id: 11127,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompensationTemplate, { of: ProjectResourcesRequest, words: "outstanding work on a project" }, {
    who: proposed({ record: People }, TEMPLATE_DRAFT),
    what: proposed({ request: ProjectResourcesRequest, raised_by: E13_2_3_3_5 }, TEMPLATE_DRAFT),
    for: proposed({ record: Project }, TEMPLATE_DRAFT),
    rule: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when a reward for project work is given" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectResourcesRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
