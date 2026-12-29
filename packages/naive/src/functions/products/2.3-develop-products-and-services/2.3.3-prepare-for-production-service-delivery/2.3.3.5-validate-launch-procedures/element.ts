import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_2_2, E2_3_3, E2_3_3_4 } from "../../../handles.ts";
import { ChangeAsked, Founder, InitialRunMonitoring, InitialRunMonitoringComputation, LaunchReadinessDecision, LaunchRequest, PrepareDeliveryRequest, VenturePhaseControl } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 19998, name: "Validate launch procedures"
// APQC PCF 8.0, element 19998, definition: "Verifying the measures/processes/techniques through systems and tools involved in the introduction of products and services."
// Ours, printed from the slots below, name: "Make the decision about whether everything is ready for a launch"
// Ours, printed from the slots below, definition: "Make the decision about whether everything is ready for a launch, so that the choice about whether everything is ready for a launch is made once, by the one who may make it, for reasons that can be read later. The question is stated by the launch readiness decision. What could be chosen is stated by the launch readiness decision. The options are judged by the version scope record and the support policy record. What is known about each option is stated by the project record, the bug record and initial run monitoring, which activity 2.3.3.4 computes. Who may decide is stated by the decision rights record. What follows from it is stated by a launch request that activity 2.1.2.2 raises. It starts when the initial run monitoring record is written, the prepare delivery request is raised or the change request is raised. It reads the version scope, product capability, project, bug, support policy, initial run monitoring, prepare delivery and change records. It is held to the decision rights and venture phase records. The founder performs it. It records the launch readiness decision."
export const e2_3_3_5: Element = {
  id: "2.3.3.5", level: 4, parent: E2_3_3,
  pcf_id: 19998,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: VersionScope, words: "whether everything is ready for a launch" }, {
    question: proposed({ decision: LaunchReadinessDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: LaunchReadinessDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: VersionScope }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Bug }, { computed: InitialRunMonitoringComputation, from: E2_3_3_4 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: LaunchRequest, raised_by: E2_1_2_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LaunchReadinessDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Project, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: InitialRunMonitoring, place: "inside" },
    { record: PrepareDeliveryRequest, place: "inside" },
    { record: ChangeAsked, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E2_3_3 },
    { ref: VenturePhaseControl, source: E2_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
