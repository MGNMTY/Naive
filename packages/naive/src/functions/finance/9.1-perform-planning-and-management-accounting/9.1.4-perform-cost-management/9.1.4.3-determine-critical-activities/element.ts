import { E9_1_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 10780, name: "Determine critical activities"
// APQC PCF 8.0, element 10780, definition: "Determine the activities that hinder the progress of finance activities. This requires the organization to determine those business activities carried out by the financial function of the organization and which are indispensable. This undertaking helps the organization triangulate those activities which are essential and where costs cannot be slashed."
// Ours, printed from the slots below, name: "Decide the classification of paid services as critical or not"
// Ours, printed from the slots below, definition: "Decide the classification of paid services as critical or not, so that two people put the same paid services as critical or not in the same group. The groups are stated by nothing, because the spend register has no field yet that marks a service as critical. Which group is part of which is stated by nothing, because critical and not critical stand side by side, and neither is part of the other. What puts a thing in a group is stated by the connection record. Who relies on it is stated by the continuity plan record and the spend register record. It is changed only by the decision rights record. It starts when the intake of a new business is finished, the monthly spend review falls due or a new recurring charge appears on a money account. It reads the spend register and connection records. It is held to the decision rights record. The finance agent performs it. It writes the spend register record."
export const e9_1_4_3: Element = {
  id: "9.1.4.3", level: 4, parent: E9_1_4,
  pcf_id: 10780,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: SpendRegister, words: "paid services as critical or not" }, {
    groups: proposed({ none: "the spend register has no field yet that marks a service as critical" }, TEMPLATE_DRAFT),
    order: proposed({ none: "critical and not critical stand side by side, and neither is part of the other" }, TEMPLATE_DRAFT),
    test: proposed({ record: Connection }, TEMPLATE_DRAFT),
    used_by: proposed([{ record: ContinuityPlan }, { record: SpendRegister }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SpendRegister, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SpendRegister, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
