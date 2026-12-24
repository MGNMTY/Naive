import { E8_2_1, E8_2_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItAlignmentComputation, TechnologyStrategyDecision } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";

// APQC PCF 8.0, element 20658, name: "Articulate IT alignment principles"
// APQC PCF 8.0, element 20658, definition: "Systematic approach to clearly communicate and operate the usage of information technology as it relates to business objectives."
// Ours, printed from the slots below, name: "Write the policy on using IT to serve the business's goals"
// Ours, printed from the slots below, definition: "Write the policy on using IT to serve the business's goals, so that every case of using IT to serve the business's goals is decided the same way, without asking each time. The rules are stated by the architecture principle record. Whom and what they bind is stated by the architecture principle record. The figures it fixes are stated by nothing, because a principle sets no figure. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from it alignment, which activity 8.2.1.6 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the principle record has no date to read it again. It starts when the technology strategy decision is taken. It reads the technology strategy and constraints records. It is held to the decision rights and venture phase records. The IT agent performs it. It writes the architecture principle record."
export const e8_2_1_5: Element = {
  id: "8.2.1.5", level: 4, parent: E8_2_1,
  pcf_id: 20658,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: ArchitecturePrinciple, words: "using IT to serve the business's goals" }, {
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    binds: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    limits: proposed({ none: "a principle sets no figure" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ItAlignmentComputation, from: E8_2_1_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the principle record has no date to read it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ArchitecturePrinciple, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyStrategyDecision, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
