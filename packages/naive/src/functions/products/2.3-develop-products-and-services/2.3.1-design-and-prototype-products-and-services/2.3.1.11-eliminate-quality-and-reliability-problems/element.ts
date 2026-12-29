import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IssueTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../handles.ts";
import { ProductsAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

const BugTriageDue = owed("bug-triage-due", "trigger", "a schedule with no module yet", "the weekly bug triage is due");

// APQC PCF 8.0, element 10089, name: "Eliminate quality and reliability problems"
// APQC PCF 8.0, element 10089, definition: "Eliminating any problems relating to utility of the product/service over the course of its expected lifetime. Tweak the prototype in order to comply with the required quality and reliability standards. Further refine the prototype, so it may be subjected to testing."
// Ours, printed from the slots below, name: "Remove each issue with a product's quality and how long it lasts"
// Ours, printed from the slots below, definition: "Remove each issue with a product's quality and how long it lasts, so that what has gone wrong with a product's quality and how long it lasts is put right, and does not come back. What went wrong is stated by the bug record. Whom it harms, and how badly, is stated by the bug record and the product capability record. Why it happened is stated by nothing, because a bug record says how to repeat a fault and not why it happens. What puts it right is stated by the bug record and the project record. Who answers for it is stated by the product capability record. That it is over is shown by the bug record. It starts when the weekly bug triage is due. It reads the bug, product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the bug record."
export const e2_3_1_11: Element = {
  id: "2.3.1.11", level: 4, parent: E2_3_1,
  pcf_id: 10089,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("remove", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: Bug, words: "a product's quality and how long it lasts" }, {
    what: proposed({ record: Bug }, TEMPLATE_DRAFT),
    harmed: proposed([{ record: Bug }, { record: ProductCapability }], TEMPLATE_DRAFT),
    cause: proposed({ none: "a bug record says how to repeat a fault and not why it happens" }, TEMPLATE_DRAFT),
    fix: proposed([{ record: Bug }, { record: Project }], TEMPLATE_DRAFT),
    owner: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: Bug }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Bug, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Bug, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: BugTriageDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
