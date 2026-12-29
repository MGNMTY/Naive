import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_2_4, E10_3_2, E10_3_3 } from "../../../assets/handles.ts";
import { E13_6_4 } from "../../../capabilities/handles.ts";
import { E12_4_4 } from "../../../external-relationships/handles.ts";
import { E8_2, E8_2_5, E8_3_8, E8_5_3_7, E8_5_5, E8_6_2, E8_6_5, E8_7_7 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DesignTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../service-delivery/handles.ts";
import { ArchitectureConformanceComputation, ItAgent, PolicyExceptionRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Project } from "../../../../records/types/project.record.ts";

const TechnologyStrategyDecided = owed("technology-strategy-decided", "trigger", "an event with no module yet", "a technology strategy is decided");
const ArchitectureExceptionRequested = owed("architecture-exception-requested", "trigger", "a request with no module yet", "a design asks for an exception to the architecture principles");

// APQC PCF 8.0, element 20668, name: "Define and maintain enterprise architecture"
// APQC PCF 8.0, element 20668, definition: "Outlining and maintaining the organization's IT architecture. Establish the IT architecture definition and framework. Ensure the relevance of IT. Create and confirm the approach for IT maintenance. Create rules and regulations to guide IT architecture. Authenticate and finalize all IT related research and innovation that takes place within the organization."
// Ours, printed from the slots below, name: "Set and keep the design of the business's systems as a whole"
// Ours, printed from the slots below, definition: "Set and keep the design of the business's systems as a whole, so that whoever makes the business's systems as a whole knows what to make, and it does what it is for once made. What it must do is stated by the goal record and the service record. Its parts, and how they fit, are stated by the configuration item record, the connection record and the venture data model record. How it behaves in use is stated by the service record. What it must stay within is stated by the architecture principle record and the constraints record. Why this was chosen is stated by the architecture principle record. That it works is shown by architecture conformance, which activity 8.5.3.7 computes. It is approved only by the decision rights record. It starts when a technology strategy is decided or a design asks for an exception to the architecture principles. It reads the constraints, venture data model, configuration item, connection, change request and project records. It is held to the decision rights record. The IT agent performs it. It writes the architecture principle, decision rights, request and decision record records. It raises a policy exception request."
export const e8_2_3: Element = {
  id: "8.2.3", level: 3, parent: E8_2,
  pcf_id: 20668,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("set and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ArchitecturePrinciple, words: "the business's systems as a whole" }, {
    does: proposed([{ record: Goal }, { record: Service }], TEMPLATE_DRAFT),
    made_of: proposed([{ record: ConfigurationItem }, { record: Connection }, { record: VentureDataModel }], TEMPLATE_DRAFT),
    behaves: proposed({ record: Service }, TEMPLATE_DRAFT),
    limits: proposed([{ record: ArchitecturePrinciple }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ArchitecturePrinciple, type: "stored", place: "inside" },
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ChangeRequest, place: "inside" },
    { record: Project, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TechnologyStrategyDecided },
    { kind: "request", ref: ArchitectureExceptionRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to guide IT architecture", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: proposed([{"to":E8_5_5,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E10_3_2,"kind":"control"},{"to":E12_4_4,"kind":"control"},{"to":E13_6_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
