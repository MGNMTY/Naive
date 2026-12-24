import { E10_1_2, E10_1_2_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, PlanConstructionRequest, PropertyStrategy } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 10962, name: "Manage construction or modification to building"
// APQC PCF 8.0, element 10962, definition: "Constructing the buildings. Manage renovations according to requirements and demands."
// Ours, printed from the slots below, name: "Manage the project for fitting out or altering the chosen place"
// Ours, printed from the slots below, definition: "Manage the project for fitting out or altering the chosen place, so that fitting out or altering the chosen place is finished once, on time, for what was agreed. What it makes is stated by the property strategy record and the work order record. What is in it and out of it is stated by the work order record and a request to plan construction that activity 10.1.2.5 raises. When it starts and ends is stated by the work order record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the property strategy record is written or the lease record is written. It reads the property strategy and lease records. It is held to the decision rights record. The assets agent performs it. It writes the work order record. It raises a request to plan construction."
export const e10_1_2_5: Element = {
  id: "10.1.2.5", level: 4, parent: E10_1_2,
  pcf_id: 10962,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "fitting out or altering the chosen place" }, {
    result: proposed([{ record: PropertyStrategy }, { record: WorkOrder }], TEMPLATE_DRAFT),
    scope: proposed([{ record: WorkOrder }, { request: PlanConstructionRequest, raised_by: E10_1_2_5 }], TEMPLATE_DRAFT),
    dates: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: PlanConstructionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PropertyStrategy, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E10_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
