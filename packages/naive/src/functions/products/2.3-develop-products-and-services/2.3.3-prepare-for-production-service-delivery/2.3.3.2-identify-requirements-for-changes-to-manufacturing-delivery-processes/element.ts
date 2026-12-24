import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_3, E2_3_3_2, E2_3_3_4_1 } from "../../../handles.ts";
import { ChangeAsked, InitialRunMonitoringComputation, ProductsAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 10097, name: "Identify requirements for changes to manufacturing/delivery processes"
// APQC PCF 8.0, element 10097, definition: "Identifying any changes that need to be effectuated in the organization's internal processes for manufacturing, and delivering the newly developed products/services. Determine if any changes need to be made to the production and distribution processes, in light of the new products/services. Begin production process planning. Prepare for factory layout planning. Generate shop-floor instructions and changes to the supply chain."
// Ours, printed from the slots below, name: "Define each requirement of a change to how products are made and delivered"
// Ours, printed from the slots below, definition: "Define each requirement of a change to how products are made and delivered, so that whoever makes a change to how products are made and delivered, and whoever checks it, mean the same thing by done. What must hold is stated by a change request that activity 2.3.3.2 raises. Where it comes from is stated by the product capability record and the version scope record. What must meet it is stated by the process record. By when it must hold is stated by the version scope record. That it holds is shown by initial run monitoring, which task 2.3.3.4.1 computes. It is changed or dropped only by the decision rights record. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the product capability, version scope and process records. It is held to the decision rights and venture phase records. The products agent performs it. It raises a change request."
export const e2_3_3_2: Element = {
  id: "2.3.3.2", level: 4, parent: E2_3_3,
  pcf_id: 10097,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.58), content: proposed("define", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Process, words: "a change to how products are made and delivered" }, {
    must_hold: proposed({ request: ChangeAsked, raised_by: E2_3_3_2 }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: ProductCapability }, { record: VersionScope }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Process }, TEMPLATE_DRAFT),
    due: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    check: proposed({ computed: InitialRunMonitoringComputation, from: E2_3_3_4_1 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: VersionScope, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
