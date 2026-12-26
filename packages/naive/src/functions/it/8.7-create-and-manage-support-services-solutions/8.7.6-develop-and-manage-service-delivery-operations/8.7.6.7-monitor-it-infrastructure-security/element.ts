import { E8_3_3_2, E8_7_6, E8_7_6_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItThreatAssessmentComputation, OperationsHealth, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { SecurityAlert } from "../../../../../records/types/security-alert.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 20912, name: "Monitor IT infrastructure security"
// APQC PCF 8.0, element 20912, definition: "Identifying, examining, and recognizing any flaw or breach in security of IT infrastructure. Ensure that protocols and guidelines for individual IT components are being followed and there is no misuse of information and breach of individual or organizational privacy."
// Ours, printed from the slots below, name: "Watch the controls on the security of the IT infrastructure"
// Ours, printed from the slots below, definition: "Watch the controls on the security of the IT infrastructure, so that a mistake or a fraud in the security of the IT infrastructure is stopped, or seen soon after. The risk it holds down is stated by it threat assessment, which activity 8.3.3.2 computes. What it checks or limits is stated by the configuration item record and the connection record. It is performed by the team plan record. When it runs is stated by nothing, because no record says how often security is checked. That it ran is shown by operations health, which activity 8.7.6.7 computes. What follows when it fails is stated by the incident record. It starts when a probe fails, a check fails or a job misses. It reads the connection, configuration item and policy records. The IT agent performs it. It writes the security alert and request records. It computes operations health."
export const e8_7_6_7: Element = {
  id: "8.7.6.7", level: 4, parent: E8_7_6,
  pcf_id: 20912,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: ConfigurationItem, words: "the security of the IT infrastructure" }, {
    risk: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_2 }, TEMPLATE_DRAFT),
    check: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says how often security is checked" }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: OperationsHealthComputation, from: E8_7_6_7 }, TEMPLATE_DRAFT),
    failed: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation },
    { record: SecurityAlert, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
