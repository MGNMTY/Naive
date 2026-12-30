import { E13_1_2, E13_1_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AmendmentDecision, CapabilitiesAgent, ImprovementOpportunitiesComputation, MembershipTestControl, Need, ProcessFrameworkDocument, ShippedElementModulesControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ElementRetirement } from "../../../../../records/types/element-retirement.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../../records/types/process-improvement.record.ts";

// APQC PCF 8.0, element 16385, name: "Establish and maintain process framework"
// APQC PCF 8.0, element 16385, definition: "Defining and managing the framework that outlines the required business processes of the organization, key elements, and how they should interact. Institute strategy infrastructure and product, operations, and enterprise management."
// Ours, printed from the slots below, name: "Make each change to the list of processes the business performs"
// Ours, printed from the slots below, definition: "Make each change to the list of processes the business performs, so that the list of processes the business performs is altered on purpose, and what depended on the old way still works. What is altered is stated by the element retirement record and the amendment to the process framework decision. Why it is made is stated by the need record, the element retirement record and improvement opportunities, which activity 13.1.5.1 computes. Whom and what it touches is stated by the process record. What could go wrong is stated by nothing, because no record says what could go wrong when a process is added or dropped. How it is undone is stated by nothing, because dropping a process is one way, and no record says how an added one is undone. It is approved only by the decision rights record. That it took hold is shown by the process framework record. It starts when a need reaches a proposal, a person asks to retire an element or Improve processes finds an improvement that changes the framework. It reads the need, process, element retirement and process improvement records. It is held to the shipped element modules, membership test and decision rights records. The capabilities agent performs it. It writes the element retirement record. It records the amendment to the process framework decision. It compiles process framework."
export const e13_1_2_1: Element = {
  id: "13.1.2.1", level: 4, parent: E13_1_2,
  pcf_id: 16385,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: ProcessFrameworkDocument, words: "the list of processes the business performs" }, {
    from_to: proposed([{ record: ElementRetirement }, { decision: AmendmentDecision }], TEMPLATE_DRAFT),
    reason: proposed([{ record: Need }, { record: ElementRetirement }, { computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }], TEMPLATE_DRAFT),
    touches: proposed({ record: Process }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a process is added or dropped" }, TEMPLATE_DRAFT),
    back: proposed({ none: "dropping a process is one way, and no record says how an added one is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ProcessFrameworkDocument }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcessFrameworkDocument, type: "compiled", place: "inside" },
    { record: ElementRetirement, type: "stored", place: "inside" },
    { record: AmendmentDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Need, place: "inside" },
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: ProcessImprovement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ShippedElementModulesControl, source: E13_1_2 },
    { ref: MembershipTestControl, source: E13_1_2 },
    { ref: DecisionRights, source: E13_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
