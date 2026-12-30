import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4, E13_1_5, E13_3_2, E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E8_1_7, E8_2_5 } from "../../../it/handles.ts";
import { E3_3_5 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5, E5_3, E5_3_4 } from "../../handles.ts";
import { FunctionSwitchControl, ServiceDeliveryAgent, ServicePerformanceComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceRun } from "../../../../records/types/service-run.record.ts";
import { ServiceSystem } from "../../../../records/types/service-system.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ServiceRunDue = owed("service-run-due", "trigger", "a schedule with no module yet", "a scheduled run falls due under a live system and a sold service");

// APQC PCF 8.0, element 21637, name: "Operate service delivery system"
// APQC PCF 8.0, element 21637, definition: "Executing day-to-day service delivery activities using the established service delivery system to meet service commitments, performance expectations, and customer needs."
// Ours, printed from the slots below, name: "Run the process for each visit, session or job a customer has bought"
// Ours, printed from the slots below, definition: "Run the process for each visit, session or job a customer has bought, so that each visit, session or job a customer has bought comes out the same way each time, whoever does the work. What starts it is stated by the sales order record and the service system record. What it takes in is stated by the service system record and the service offer record. The steps are stated by the service offer record. The rules it is held to are stated by the service level record. What comes out is stated by the service run record. Whether it goes right is seen from the service run record and service performance, which process 5.3.4 computes. Who answers for it is stated by the service system record. It starts when a scheduled run falls due under a live system and a sold service. It reads the service system, service offer, sales order and relationship records. It is held to the function switch and service level records. The service delivery agent performs it. It writes the service run record."
export const e5_3_3: Element = {
  id: "5.3.3", level: 3, parent: E5_3,
  pcf_id: 21637,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ServiceRun, words: "each visit, session or job a customer has bought" }, {
    start: proposed([{ record: SalesOrder }, { record: ServiceSystem }], TEMPLATE_DRAFT),
    uses: proposed([{ record: ServiceSystem }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    steps: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    rules: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    result: proposed({ record: ServiceRun }, TEMPLATE_DRAFT),
    watched: proposed([{ record: ServiceRun }, { computed: ServicePerformanceComputation, from: E5_3_4 }], TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceRun, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceSystem, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: ServiceLevel, source: E5 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: ServiceRunDue }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet service commitments", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E8_1_7,"kind":"input"},{"to":E8_2_5,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
