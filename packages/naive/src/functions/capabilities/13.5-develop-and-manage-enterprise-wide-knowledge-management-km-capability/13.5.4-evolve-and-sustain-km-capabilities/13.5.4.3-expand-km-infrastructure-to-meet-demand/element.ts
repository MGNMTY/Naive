import { E13_5_2_1, E13_5_4, E13_5_4_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmAssessmentComputation } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20971, name: "Expand KM infrastructure to meet demand"
// APQC PCF 8.0, element 20971, definition: "Augmenting available resources to better leverage the offerings of the organization to serve existing clients and to expand the client base."
// Ours, printed from the slots below, name: "Expand the system for finding knowledge as more people use it"
// Ours, printed from the slots below, definition: "Expand the system for finding knowledge as more people use it, so that those who rely on finding knowledge as more people use it can count on it to work, and know what happens when it does not. What it does for its users is stated by a request request that activity 13.5.4.3 raises. What it is made of is stated by the knowledge sources record and the connection record. What it is connected to is stated by the connection record. Who uses it is stated by km assessment, which activity 13.5.2.1 computes. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when the KM assessment falls below a line or use of the knowledge base outgrows its infrastructure. It reads the performance assessment record. It is held to the KM strategy record. The capabilities agent performs it. It writes the decision record, request and metric records."
export const e13_5_4_3: Element = {
  id: "13.5.4.3", level: 4, parent: E13_5_4,
  pcf_id: 20971,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("expand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "finding knowledge as more people use it" }, {
    does: proposed({ request: Request, raised_by: E13_5_4_3 }, TEMPLATE_DRAFT),
    parts: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: PerformanceAssessment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet demand", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
