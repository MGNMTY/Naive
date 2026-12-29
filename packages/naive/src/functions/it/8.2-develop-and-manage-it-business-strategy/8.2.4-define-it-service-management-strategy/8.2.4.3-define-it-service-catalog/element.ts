import { E8_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItServiceCatalogDocument, ServiceManagementStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20677, name: "Define IT service catalog"
// APQC PCF 8.0, element 20677, definition: "Create and design an organized and curated collection of all IT-related services that can be performed by, for, or within the organization."
// Ours, printed from the slots below, name: "Settle the classification of IT services"
// Ours, printed from the slots below, definition: "Settle the classification of IT services, so that two people put the same IT services in the same group. The groups are stated by the service management strategy decision and the service record. Which group is part of which is stated by nothing, because the catalog has one level of kinds and no kind sits inside another. What puts a thing in a group is stated by the service management strategy decision. Who relies on it is stated by the IT service catalog record. It is changed only by the decision rights record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the service, connection and spend register records. It is held to the decision rights record. The founder performs it. It writes the service and request records. It records the service management strategy decision."
export const e8_2_4_3: Element = {
  id: "8.2.4.3", level: 4, parent: E8_2_4,
  pcf_id: 20677,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Service, words: "IT services" }, {
    groups: proposed([{ decision: ServiceManagementStrategyDecision }, { record: Service }], TEMPLATE_DRAFT),
    order: proposed({ none: "the catalog has one level of kinds and no kind sits inside another" }, TEMPLATE_DRAFT),
    test: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    used_by: proposed({ record: ItServiceCatalogDocument }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceManagementStrategyDecision, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
