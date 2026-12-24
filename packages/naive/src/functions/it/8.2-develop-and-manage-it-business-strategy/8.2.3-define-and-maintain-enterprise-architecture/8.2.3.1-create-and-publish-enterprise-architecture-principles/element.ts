import { E8_2_3, E8_5_3_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ArchitectureConformanceComputation, Founder } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20670, name: "Create and publish enterprise architecture principles"
// APQC PCF 8.0, element 20670, definition: "Creating and publishing high level statements of the fundamental values (principles) based on the organization's objectives that guide Information Technology decision-making and activities, and are the foundation for enterprise architecture."
// Ours, printed from the slots below, name: "Write and publish the policy on building the business's systems"
// Ours, printed from the slots below, definition: "Write and publish the policy on building the business's systems, so that every case of building the business's systems is decided the same way, without asking each time. The rules are stated by the architecture principle record. Whom and what they bind is stated by the architecture principle record. The figures it fixes are stated by nothing, because a principle sets no figure. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from architecture conformance, which activity 8.5.3.7 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the principle record has no date to read it again. It starts when a technology strategy is decided or a design asks for an exception to the architecture principles. It reads the architecture principle, constraints and venture data model records. It is held to the decision rights record. The founder performs it. It writes the architecture principle record."
export const e8_2_3_1: Element = {
  id: "8.2.3.1", level: 4, parent: E8_2_3,
  pcf_id: 20670,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write and publish", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: ArchitecturePrinciple, words: "building the business's systems" }, {
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    binds: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    limits: proposed({ none: "a principle sets no figure" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the principle record has no date to read it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ArchitecturePrinciple, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
