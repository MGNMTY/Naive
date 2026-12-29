import { E8_4_4, E8_4_4_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InformationHealth, InformationHealthComputation, ItAgent } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { TraceSpan } from "../../../../../records/types/trace-span.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";

// APQC PCF 8.0, element 20782, name: "Perform internal usage audits"
// APQC PCF 8.0, element 20782, definition: "Verification of information access and usage through regular reports on organizational performance."
// Ours, printed from the slots below, name: "Carry out the assessment of the use that people and agents make of business information"
// Ours, printed from the slots below, definition: "Carry out the assessment of the use that people and agents make of business information, so that whether the use that people and agents make of business information is good enough is known from evidence, and something is done about it. What is looked at is stated by the knowledge sources record. It is held against the permission record. The evidence is stated by the trace span record. What was found is stated by information health, which activity 8.4.4.3 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the permission record. It starts when the connection record is written. It reads the permission, knowledge sources and connection records. The IT agent performs it. It writes the request record. It computes information health."
export const e8_4_4_3: Element = {
  id: "8.4.4.3", level: 4, parent: E8_4_4,
  pcf_id: 20782,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Permission, words: "the use that people and agents make of business information" }, {
    of: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    against: proposed({ record: Permission }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TraceSpan }, TEMPLATE_DRAFT),
    found: proposed({ computed: InformationHealthComputation, from: E8_4_4_3 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Permission, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
