import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_4 } from "../../../capabilities/handles.ts";
import { E8, E8_4, E8_4_4_1 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DesignTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ConnectionAdded, DataObjectivesAndGovernanceDecision, InformationHealthComputation, ItAgent, RetirementIsOneWayControl, SystemOfRecordRecommendation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { DataSourceCheck } from "../../../../records/types/data-source-check.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const OnboardingAskedAboutOtherSystems = owed("onboarding-asked-about-other-systems", "trigger", "a request with no module yet", "onboarding asks whether the business runs on other systems");
const RecordTypeMoveRequested = owed("record-type-move-requested", "trigger", "a request with no module yet", "a person asks to move a record type");

// APQC PCF 8.0, element 20770, name: "Define and maintain business information architecture"
// APQC PCF 8.0, element 20770, definition: "Creating strategies to manage the organization's information and content. Outline the architecture for information collection and communication. Administer information resources, data management and content."
// Ours, printed from the slots below, name: "Keep the design of the business's whole store of information"
// Ours, printed from the slots below, definition: "Keep the design of the business's whole store of information, so that whoever makes the business's whole store of information knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the venture data model record and the knowledge sources record. How it behaves in use is stated by the knowledge sources record and the connection record. What it must stay within is stated by the data objectives and governance decision. Why this was chosen is stated by the system of record recommendation record. That it works is shown by information health, which activity 8.4.4.1 computes. It is approved only by the decision rights record. It starts when onboarding asks whether the business runs on other systems, a connection is added or a person asks to move a record type. It reads the connection, goal, product, requirement, system of record recommendation, people, configuration item and architecture principle records. It is held to the decision rights record and the rule that retiring cannot be undone without an override and a reason. The IT agent performs it. It writes the knowledge sources, venture data model, data source check, change request and request records."
export const e8_4_2: Element = {
  id: "8.4.2", level: 3, parent: E8_4,
  pcf_id: 20770,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: KnowledgeSources, words: "the business's whole store of information" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: VentureDataModel }, { record: KnowledgeSources }], TEMPLATE_DRAFT),
    behaves: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    limits: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    why: proposed({ record: SystemOfRecordRecommendation }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeSources, type: "stored", place: "inside" },
    { record: VentureDataModel, type: "stored", place: "inside" },
    { record: DataSourceCheck, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: SystemOfRecordRecommendation, place: "inside" },
    { record: People, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: RetirementIsOneWayControl, source: E8 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: OnboardingAskedAboutOtherSystems },
    { kind: "event", ref: ConnectionAdded },
    { kind: "request", ref: RecordTypeMoveRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage the organization 's information and content", DEFINITION_CUE, 0.91),
  arrows: proposed([{"to":E13_8_4,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
