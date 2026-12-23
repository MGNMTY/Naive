import { E8_6_1, E8_6_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentOutcomes, DeploymentOutcomesComputation, DeploymentStandardsDecision, ItAgent } from "../../../../shared/owed.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20831, name: "Analyze deployments outcomes"
// APQC PCF 8.0, element 20831, definition: "Evaluating the impact (pros and cons) of IT services deployment."
// Ours, printed from the slots below, name: "Work out the performance of the work of releasing IT changes"
// Ours, printed from the slots below, definition: "Work out the performance of the work of releasing IT changes, so that where the work of releasing IT changes falls short is seen while there is still time to act. What was expected is stated by the deployment standards decision. What happened is stated by the software release record. How far apart the two are is deployment outcomes, which activity 8.6.1.6 computes. Why they differ is stated by the incident record. What is done about it is stated by the deployment standards decision. It starts when the first deployment or deployment outcomes cross a line. It reads the software release record. It is held to the decision rights and delegation records. The IT agent performs it. It computes deployment outcomes."
export const e8_6_1_6: Element = {
  id: "8.6.1.6", level: 4, parent: E8_6_1,
  pcf_id: 20831,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SoftwareRelease, words: "the work of releasing IT changes" }, {
    expected: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    happened: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    gap: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeploymentOutcomes, type: "computed", place: "inside", by: DeploymentOutcomesComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SoftwareRelease, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
