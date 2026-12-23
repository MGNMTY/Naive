import { E8_5_4_1, E8_5_4_1_6 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../../../records/types/instruction-file.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { SoftwareRelease } from "../../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20815, name: "Bundle service/solution deployment packaging"
// APQC PCF 8.0, element 20815, definition: "Creating and implementing a strategy for the deployment of IT service/solution by defining all of the activities that make the IT function available for use. Define the deployment process, procedures, and tools. Select the most feasible and practical methodologies for the deployment process."
// Ours, printed from the slots below, name: "Draw up the plan for putting newly built software into use"
// Ours, printed from the slots below, definition: "Draw up the plan for putting newly built software into use, so that those who work on putting newly built software into use reach one result by a date, and each knows their part. The result it is meant to reach is stated by a change request that task 8.5.4.1.6 raises. The work that gets there is stated by a change request that task 8.5.4.1.6 raises. Who does each part is stated by the change request record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request names no money and no hours. What it takes for granted is stated by nothing, because a change request does not say what it takes for granted. Whether it is on course is seen from the software release record. It is approved only by the decision rights record. It starts when a solution architecture is decided or a requirement is scheduled. It reads the product, instruction file and change records. The IT agent performs it. It raises a change request."
export const e8_5_4_1_6: Element = {
  id: "8.5.4.1.6", level: 5, parent: E8_5_4_1,
  pcf_id: 20815,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "putting newly built software into use" }, {
    result: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_6 }, TEMPLATE_DRAFT),
    work: proposed({ request: ChangeAsked, raised_by: E8_5_4_1_6 }, TEMPLATE_DRAFT),
    who: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    dates: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a change request names no money and no hours" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "a change request does not say what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: ChangeAsked, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
