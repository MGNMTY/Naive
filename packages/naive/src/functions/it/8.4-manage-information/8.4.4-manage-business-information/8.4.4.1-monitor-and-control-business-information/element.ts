import { E8_4_4, E8_4_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InformationHealth, InformationHealthComputation, ItAgent } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 20780, name: "Monitor and control business information"
// APQC PCF 8.0, element 20780, definition: "Defining the rules, diction, and logic that make up the framework of the organization's information architecture. Monitoring and controlling information attributes that flow through the IT framework."
// Ours, printed from the slots below, name: "Keep up the assessment of the freshness of business information"
// Ours, printed from the slots below, definition: "Keep up the assessment of the freshness of business information, so that whether the freshness of business information is good enough is known from evidence, and something is done about it. What is looked at is stated by the knowledge sources record. It is held against the connection record. The evidence is stated by the connection record. What was found is stated by information health, which activity 8.4.4.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the connection record. It starts when a sync cadence passes or a connection fails. It reads the knowledge sources, connection and venture data model records. The IT agent performs it. It writes the request and ranking records. It computes information health."
export const e8_4_4_1: Element = {
  id: "8.4.4.1", level: 4, parent: E8_4_4,
  pcf_id: 20780,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: KnowledgeSources, words: "the freshness of business information" }, {
    of: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    against: proposed({ record: Connection }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Connection }, TEMPLATE_DRAFT),
    found: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
