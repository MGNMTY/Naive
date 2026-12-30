import { E13_1_5, E13_1_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ImprovementMethodDecision, ImprovementOpportunitiesComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../../records/types/process-improvement.record.ts";

// APQC PCF 8.0, element 16399, name: "Perform continuous improvement activities"
// APQC PCF 8.0, element 16399, definition: "Persistently implementing activities for improving business processes."
// Ours, printed from the slots below, name: "Make each change to any step of a process small enough to alter in daily work"
// Ours, printed from the slots below, definition: "Make each change to any step of a process small enough to alter in daily work, so that any step of a process small enough to alter in daily work is altered on purpose, and what depended on the old way still works. What is altered is stated by the process record. Why it is made is stated by improvement opportunities, which activity 13.1.5.1 computes and the improvement method decision. Whom and what it touches is stated by the process record. What could go wrong is stated by nothing, because no record says what could go wrong when a step is changed. How it is undone is stated by nothing, because no record keeps how a changed step is undone. It is approved only by the decision rights record. That it took hold is shown by the process record. It starts when the improvement method decision is taken. It reads the process, process improvement and improvement method records. It is held to the decision rights record. The capabilities agent performs it. It writes the process and process improvement records."
export const e13_1_5_4: Element = {
  id: "13.1.5.4", level: 4, parent: E13_1_5,
  pcf_id: 16399,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Process, words: "any step of a process small enough to alter in daily work" }, {
    from_to: proposed({ record: Process }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, { decision: ImprovementMethodDecision }], TEMPLATE_DRAFT),
    touches: proposed({ record: Process }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a step is changed" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record keeps how a changed step is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }, { record: ProcessImprovement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ProcessImprovement, place: "inside" },
    { record: ImprovementMethodDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_1_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
