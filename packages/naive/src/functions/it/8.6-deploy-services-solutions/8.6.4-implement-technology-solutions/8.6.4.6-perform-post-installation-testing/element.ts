import { E8_6_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { SystemTest } from "../../../../../records/types/system-test.record.ts";

// APQC PCF 8.0, element 20854, name: "Perform post-installation testing"
// APQC PCF 8.0, element 20854, definition: "Perform testing after installation to confirm expected performance is met."
// Ours, printed from the slots below, name: "Make the assessment of software that has just been installed"
// Ours, printed from the slots below, definition: "Make the assessment of software that has just been installed, so that whether software that has just been installed is good enough is known from evidence, and something is done about it. What is looked at is stated by the software release record. It is held against the requirement record. The evidence is stated by the software release record. What was found is stated by the software release record. Who judges is stated by the team plan record. What is done about it is stated by the software release record. It starts when an approved change's window opens. It reads the software release and product records. It is held to the decision rights record. The IT agent performs it. It writes the software release and system test records."
export const e8_6_4_6: Element = {
  id: "8.6.4.6", level: 4, parent: E8_6_4,
  pcf_id: 20854,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SoftwareRelease, words: "software that has just been installed" }, {
    of: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    found: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }, { record: SystemTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("installation to confirm expected performance is met", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
