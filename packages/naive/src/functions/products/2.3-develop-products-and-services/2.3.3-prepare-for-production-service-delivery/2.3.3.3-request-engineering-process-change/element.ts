import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_3, E2_3_3_3, E2_3_3_4_1 } from "../../../handles.ts";
import { ChangeAsked, InitialRunMonitoring, InitialRunMonitoringComputation, ProductsAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 11418, name: "Request engineering/process change"
// APQC PCF 8.0, element 11418, definition: "Requesting changes in the production and/or delivery operations for processing the new or revised products/services. Rectify any problems identified in the manufacturing or delivery processes (through Monitor production runs [11417]). Seek changes in components, repair machinery, optimize production lines, and tweak factory assemblies through a formal notice to the concerned division, known as an engineering change order."
// Ours, printed from the slots below, name: "Ask for each change to the way a product is made or delivered"
// Ours, printed from the slots below, definition: "Ask for each change to the way a product is made or delivered, so that the way a product is made or delivered is altered on purpose, and what depended on the old way still works. What is altered is stated by the process record and a change request that activity 2.3.3.3 raises. Why it is made is stated by the bug record and initial run monitoring, which task 2.3.3.4.1 computes. Whom and what it touches is stated by the change request record. What could go wrong is stated by the change request record. How it is undone is stated by the change request record. It is approved only by the decision rights record. That it took hold is shown by the change request record. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the process, software release, bug and initial run monitoring records. It is held to the decision rights and venture phase records. The products agent performs it. It raises a change request."
export const e2_3_3_3: Element = {
  id: "2.3.3.3", level: 4, parent: E2_3_3,
  pcf_id: 11418,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Process, words: "the way a product is made or delivered" }, {
    from_to: proposed([{ record: Process }, { request: ChangeAsked, raised_by: E2_3_3_3 }], TEMPLATE_DRAFT),
    reason: proposed([{ record: Bug }, { computed: InitialRunMonitoringComputation, from: E2_3_3_4_1 }], TEMPLATE_DRAFT),
    touches: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    back: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeAsked, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Bug, place: "inside" },
    { record: InitialRunMonitoring, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
