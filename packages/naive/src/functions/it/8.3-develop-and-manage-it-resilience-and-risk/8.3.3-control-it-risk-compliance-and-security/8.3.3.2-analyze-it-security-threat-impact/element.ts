import { E8_3_3, E8_3_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItThreatAssessment, ItThreatAssessmentComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 20723, name: "Analyze IT security threat impact"
// APQC PCF 8.0, element 20723, definition: "Analyzing the impact of threats to critical IT assets across different departments and functions in the organization in terms of quantifiable results."
// Ours, printed from the slots below, name: "Measure each risk to critical company systems under attack"
// Ours, printed from the slots below, definition: "Measure each risk to critical company systems under attack, so that what could harm critical company systems under attack is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the connection record and the configuration item record. Its likelihood is stated by the risk record. What it would do is stated by it threat assessment, which activity 8.3.3.2 computes. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the risk, connection, configuration item and process records. It is held to the decision rights record. The IT agent performs it. It writes the request record. It computes it threat assessment."
export const e8_3_3_2: Element = {
  id: "8.3.3.2", level: 4, parent: E8_3_3,
  pcf_id: 20723,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: ConfigurationItem, words: "critical company systems under attack" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_2 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
