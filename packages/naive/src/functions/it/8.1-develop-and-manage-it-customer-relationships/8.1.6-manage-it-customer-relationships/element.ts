import { BUSINESS } from "../../../../core/element-id.ts";
import { E8_1, E8_1_1_2 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ItAgent, ItCustomerCapabilityComputation, ItLandscape, ItServiceCatalogDocument, RelationshipMechanismDecision, RequirementRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";

const FunctionGoalChanged = owed("function-goal-changed", "trigger", "an event with no module yet", "a function's goals change");
const ItRelationshipReviewDue = owed("it-relationship-review-due", "trigger", "a schedule with no module yet", "the review of the relationship between IT and its customers falls due");

// APQC PCF 8.0, element 20641, name: "Manage IT customer relationships"
// APQC PCF 8.0, element 20641, definition: "Managing the IT relationship with its customers by systematically coordinating interactions over multiple touch points on a regular basis. Coordinate the IT's efforts to reach out to its customers, which include emails, social-media interactions, newsletters, and direct conversations."
// Ours, printed from the slots below, name: "Keep up the relationship with each group that uses IT"
// Ours, printed from the slots below, definition: "Keep up the relationship with each group that uses IT, so that each group that uses IT and the business both keep getting what they stay for. The other side is stated by the service record. What the business gets from it is stated by the goal record. What the business owes them is stated by the service level record. Who speaks to them, and how often, is stated by the relationship mechanism decision. What has passed between them is stated by the service request record. How it stands now is seen from it customer capability, which activity 8.1.1.2 computes. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the goal, it landscape, service, IT service catalog, service request, strategic initiative, project and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the request and artifact records. It records the relationship mechanism decision. It raises a requirement request."
export const e8_1_6: Element = {
  id: "8.1.6", level: 3, parent: E8_1,
  pcf_id: 20641,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: RelationshipMechanismDecision, words: "each group that uses IT" }, {
    party: proposed({ record: Service }, TEMPLATE_DRAFT),
    gives: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owed: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    contact: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    history: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    health: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RelationshipMechanismDecision, type: "stored", place: "inside" },
    { record: RequirementRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Artifact, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItServiceCatalogDocument, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Project, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FunctionGoalChanged },
    { kind: "schedule", ref: ItRelationshipReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
