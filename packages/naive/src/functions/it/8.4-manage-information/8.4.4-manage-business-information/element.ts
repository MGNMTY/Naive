import { E13_6_4, E13_6_5, E13_6_7 } from "../../../capabilities/handles.ts";
import { E8_4, E8_4_4_1 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { SystemTemplate } from "../../../metamodel/head-nouns.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../products/handles.ts";
import { ConnectionFailed, InformationHealth, InformationHealthComputation, ItAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";

const SyncCadencePassed = owed("sync-cadence-passed", "trigger", "a schedule with no module yet", "a sync cadence passes");

// APQC PCF 8.0, element 20779, name: "Manage business information"
// APQC PCF 8.0, element 20779, definition: "Creating strategies to administer information and content. Understand the needs of the organization for information and content management. Realize the role of IT services for implementing the overall business strategy. Assess the implications of new technologies for managing information and content. Identify and prioritize the most effective and efficient actions for managing information and content."
// Ours, printed from the slots below, name: "Run the system for business information in daily use"
// Ours, printed from the slots below, definition: "Run the system for business information in daily use, so that those who rely on business information in daily use can count on it to work, and know what happens when it does not. What it does for its users is stated by the knowledge sources record. What it is made of is stated by the knowledge sources record and the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the permission record. How well it is working is seen from information health, which activity 8.4.4.1 computes. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when a sync cadence passes or a connection fails. It reads the knowledge sources, connection, permission, configuration item and policy records. The IT agent performs it. It writes the request, connection, venture data model and ranking records. It computes information health."
export const e8_4_4: Element = {
  id: "8.4.4", level: 3, parent: E8_4,
  pcf_id: 20779,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: KnowledgeSources, words: "business information in daily use" }, {
    does: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    parts: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Permission }, TEMPLATE_DRAFT),
    state: proposed({ computed: InformationHealthComputation, from: E8_4_4_1 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation },
    { record: Request, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
    { record: VentureDataModel, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: SyncCadencePassed },
    { kind: "event", ref: ConnectionFailed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_7,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E2_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
