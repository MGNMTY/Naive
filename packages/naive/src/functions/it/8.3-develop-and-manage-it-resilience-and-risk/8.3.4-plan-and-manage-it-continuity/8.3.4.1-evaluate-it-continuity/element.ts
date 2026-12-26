import { E8_3_4, E8_3_4_1, E8_3_4_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContinuityPlanRequest, ItAgent, ItContinuityGaps, ItContinuityGapsComputation } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";

// APQC PCF 8.0, element 20732, name: "Evaluate IT continuity"
// APQC PCF 8.0, element 20732, definition: "Evaluating IT business needs and IT's ability to recover from internal or external threat exposure."
// Ours, printed from the slots below, name: "Carry out the assessment of the business's ability to bring back each critical IT service"
// Ours, printed from the slots below, definition: "Carry out the assessment of the business's ability to bring back each critical IT service, so that whether the business's ability to bring back each critical IT service is good enough is known from evidence, and something is done about it. What is looked at is stated by the service record and the configuration item record. It is held against the it service level record. The evidence is stated by the configuration item record and the risk record. What was found is stated by it continuity gaps, which activity 8.3.4.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by a continuity plan request that activity 8.3.4.3 raises. It starts when a critical service changes or the continuity review falls due. It reads the service, it service level, configuration item, risk and incident records. The IT agent performs it. It writes the service record. It computes it continuity gaps."
export const e8_3_4_1: Element = {
  id: "8.3.4.1", level: 4, parent: E8_3_4,
  pcf_id: 20732,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Service, words: "the business's ability to bring back each critical IT service" }, {
    of: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    against: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Risk }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItContinuityGapsComputation, from: E8_3_4_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_4_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItContinuityGaps, type: "computed", place: "inside", by: ItContinuityGapsComputation },
    { record: Service, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
