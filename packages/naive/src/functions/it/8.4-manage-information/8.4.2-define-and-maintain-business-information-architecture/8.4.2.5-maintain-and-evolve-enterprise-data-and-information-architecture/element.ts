import { E8_4_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, RetirementIsOneWayControl, SystemOfRecordRecommendation } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20775, name: "Maintain and evolve enterprise data and information architecture"
// APQC PCF 8.0, element 20775, definition: "Creating and maintaining the process of designing, creating, deploying, and managing strategies to maintain enterprise data and information architecture."
// Ours, printed from the slots below, name: "Carry out each change to where a kind of record is kept"
// Ours, printed from the slots below, definition: "Carry out each change to where a kind of record is kept, so that where a kind of record is kept is altered on purpose, and what depended on the old way still works. What is altered is stated by the knowledge sources record. Why it is made is stated by the system of record recommendation record. Whom and what it touches is stated by the connection record and the knowledge sources record. What could go wrong is stated by the connection record. How it is undone is stated by the knowledge sources record. It is approved only by the decision rights record. That it took hold is shown by the knowledge sources record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the connection, system of record recommendation, knowledge sources, configuration item and architecture principle records. It is held to the decision rights record and the rule that retiring cannot be undone without an override and a reason. The founder performs it. It writes the knowledge sources, change request and request records."
export const e8_4_2_5: Element = {
  id: "8.4.2.5", level: 4, parent: E8_4_2,
  pcf_id: 20775,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.32), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: KnowledgeSources, words: "where a kind of record is kept" }, {
    from_to: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    reason: proposed({ record: SystemOfRecordRecommendation }, TEMPLATE_DRAFT),
    touches: proposed([{ record: Connection }, { record: KnowledgeSources }], TEMPLATE_DRAFT),
    risk: proposed({ record: Connection }, TEMPLATE_DRAFT),
    back: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeSources, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: SystemOfRecordRecommendation, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_4_2 },
    { ref: RetirementIsOneWayControl, source: E8_4_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to maintain enterprise data and information architecture", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
