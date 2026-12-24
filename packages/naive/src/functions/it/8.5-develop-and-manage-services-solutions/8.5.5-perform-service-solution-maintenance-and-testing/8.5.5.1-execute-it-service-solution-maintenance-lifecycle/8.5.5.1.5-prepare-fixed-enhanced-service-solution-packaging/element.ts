import { E8_5_5_1, E8_5_5_1_5 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ChangeAsked, ItAgent } from "../../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { SoftwareRelease } from "../../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20823, name: "Prepare fixed/enhanced service/solution packaging"
// APQC PCF 8.0, element 20823, definition: "Developing packaging for fixed/enhanced service/solution based on the standalone or bundled offerings to be used by the organization."
// Ours, printed from the slots below, name: "Draw up the plan for sending out repaired or improved software"
// Ours, printed from the slots below, definition: "Draw up the plan for sending out repaired or improved software, so that those who work on sending out repaired or improved software reach one result by a date, and each knows their part. The result it is meant to reach is stated by a change request that task 8.5.5.1.5 raises. The work that gets there is stated by a change request that task 8.5.5.1.5 raises. Who does each part is stated by the change request record. By when each part is done is stated by the change request record. The money and hours it may use are stated by nothing, because a change request names no money and no hours. What it takes for granted is stated by nothing, because a change request does not say what it takes for granted. Whether it is on course is seen from the software release record. It is approved only by the decision rights record. It starts when a bug is assigned to a solution or a support case is assigned to a solution. It reads the product, configuration item and change records. The IT agent performs it. It raises a change request."
export const e8_5_5_1_5: Element = {
  id: "8.5.5.1.5", level: 5, parent: E8_5_5_1,
  pcf_id: 20823,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangeRequest, words: "sending out repaired or improved software" }, {
    result: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_5 }, TEMPLATE_DRAFT),
    work: proposed({ request: ChangeAsked, raised_by: E8_5_5_1_5 }, TEMPLATE_DRAFT),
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
    { record: ConfigurationItem, place: "inside" },
    { record: ChangeAsked, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
