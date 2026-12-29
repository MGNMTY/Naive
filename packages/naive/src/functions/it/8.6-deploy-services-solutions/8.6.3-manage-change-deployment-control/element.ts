import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4_3 } from "../../../capabilities/handles.ts";
import { E8_5_5, E8_6, E8_6_2, E8_6_4, E8_6_5, E8_7_6 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ControlTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_4_2 } from "../../../service-delivery/handles.ts";
import { DeploymentScheduleDocument, ItAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SystemTest } from "../../../../records/types/system-test.record.ts";
import { ItCalendarEntry } from "../../../../records/types/it-calendar-entry.record.ts";

const ChangePlanned = owed("change-planned", "trigger", "an event with no module yet", "a change is planned");

// APQC PCF 8.0, element 20840, name: "Manage change deployment control"
// APQC PCF 8.0, element 20840, definition: "Creating and deploying an architecture for securing the changes deployed in the organization. Create and develop protocols that ensure proper and efficient use of deployed IT services and solutions. Test, evaluate, and implement the policies and protocols."
// Ours, printed from the slots below, name: "Run the controls on releasing IT changes"
// Ours, printed from the slots below, definition: "Run the controls on releasing IT changes, so that a mistake or a fraud in releasing IT changes is stopped, or seen soon after. The risk it holds down is stated by the change request record. What it checks or limits is stated by the change request record, the publication policy record and the obligation record. It is performed by the delegation record. When it runs is stated by the change request record. That it ran is shown by the change request record. What follows when it fails is stated by the change request record. It starts when a change is planned. It reads the product, bug, obligation, configuration item, service and connection records. It is held to the publication policy and delegation records. The IT agent performs it. It writes the change request, system test and it calendar entry records. It compiles deployment schedule."
export const e8_6_3: Element = {
  id: "8.6.3", level: 3, parent: E8_6,
  pcf_id: 20840,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: ChangeRequest, words: "releasing IT changes" }, {
    risk: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    check: proposed([{ record: ChangeRequest }, { record: PublicationPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
    by: proposed({ record: Delegation }, TEMPLATE_DRAFT),
    when: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    failed: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: DeploymentScheduleDocument, type: "compiled", place: "inside" },
    { record: SystemTest, type: "stored", place: "inside" },
    { record: ItCalendarEntry, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ChangePlanned }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E8_5_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
