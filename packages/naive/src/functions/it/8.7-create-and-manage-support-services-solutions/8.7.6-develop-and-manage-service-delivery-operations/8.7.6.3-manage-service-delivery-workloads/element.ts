import { E8_7_6, E8_7_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, OperationsHealth, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20908, name: "Manage service delivery workloads"
// APQC PCF 8.0, element 20908, definition: "Analyze and manage workload needs in relation to service delivery. Plan resources and mechanism around those workload needs so that services could be delivered smoothly."
// Ours, printed from the slots below, name: "Manage the resources for getting through each day's IT work"
// Ours, printed from the slots below, definition: "Manage the resources for getting through each day's IT work, so that the work of getting through each day's IT work is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by operations health, which activity 8.7.6.3 computes. What is there is stated by the configuration item record. When it is needed is stated by the service record. Where it comes from is stated by the configuration item record and the supplier record. What it costs is stated by the spend register record. What happens when there is not enough is stated by the incident record. It starts when the service record is written. It reads the service, configuration item, people and service request records. The IT agent performs it. It writes the decision record, request and ranking records. It computes operations health."
export const e8_7_6_3: Element = {
  id: "8.7.6.3", level: 4, parent: E8_7_6,
  pcf_id: 20908,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Service, words: "getting through each day's IT work" }, {
    what: proposed({ computed: OperationsHealthComputation, from: E8_7_6_3 }, TEMPLATE_DRAFT),
    have: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    when: proposed({ record: Service }, TEMPLATE_DRAFT),
    from: proposed([{ record: ConfigurationItem }, { record: Supplier }], TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    short: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: People, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
