import { E8_2_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItMeasuresAndAllocationDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Department } from "../../../../../records/types/department.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 20692, name: "Select, deploy, and operate IT performance analytics tools"
// APQC PCF 8.0, element 20692, definition: "Select, establish, and operate analytics tool to analyze data and extract actionable and commercially relevant information on IT performance to evaluate or increase performance."
// Ours, printed from the slots below, name: "Choose and run the system for the figures on how IT is doing"
// Ours, printed from the slots below, definition: "Choose and run the system for the figures on how IT is doing, so that those who rely on the figures on how IT is doing can count on it to work, and know what happens when it does not. What it does for its users is stated by the IT measures and allocation decision. What it is made of is stated by the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the permission record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the department record. It starts when the metric record is written. It reads the IT measures and allocation, connection, metric and spend register records. It is held to the decision rights record. The founder performs it. It writes the decision record, change request, request and ranking records. It records the IT measures and allocation decision."
export const e8_2_5_9: Element = {
  id: "8.2.5.9", level: 4, parent: E8_2_5,
  pcf_id: 20692,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("choose and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: ItMeasuresAndAllocationDecision, words: "the figures on how IT is doing" }, {
    does: proposed({ decision: ItMeasuresAndAllocationDecision }, TEMPLATE_DRAFT),
    parts: proposed({ record: Connection }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Permission }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Department }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItMeasuresAndAllocationDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItMeasuresAndAllocationDecision, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Metric, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to analyze data and extract actionable and commercially relevant information on IT performance to evaluate or increase performance", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
