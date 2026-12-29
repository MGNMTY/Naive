import { E8_3_3, E8_3_3_9 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItThreatAssessment, ItThreatAssessmentComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20729, name: "Monitor and manage IT activity risk"
// APQC PCF 8.0, element 20729, definition: "Monitoring and managing risks related to IT adoption within the organization."
// Ours, printed from the slots below, name: "Watch each risk to the business in its everyday use of IT"
// Ours, printed from the slots below, definition: "Watch each risk to the business in its everyday use of IT, so that what could harm the business in its everyday use of IT is answered before it happens. What could happen is stated by it threat assessment, which activity 8.3.3.9 computes. What would cause it is stated by the permission record and the connection record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the risk, connection, configuration item, permission and spend register records. It is held to the decision rights record. The IT agent performs it. It writes the decision record and request records. It computes it threat assessment."
export const e8_3_3_9: Element = {
  id: "8.3.3.9", level: 4, parent: E8_3_3,
  pcf_id: 20729,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: Permission, words: "the business in its everyday use of IT" }, {
    event: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_9 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Permission }, { record: Connection }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Permission, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
