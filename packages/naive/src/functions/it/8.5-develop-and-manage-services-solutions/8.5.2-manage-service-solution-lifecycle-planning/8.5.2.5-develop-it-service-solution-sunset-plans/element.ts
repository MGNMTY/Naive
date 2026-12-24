import { E8_5_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SolutionLifecycleDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20798, name: "Develop IT service/solution \"sunset\" plans"
// APQC PCF 8.0, element 20798, definition: "Developing plans to retire IT service/solution resources when the service/solution is no longer feasible."
// Ours, printed from the slots below, name: "Draw up the plan for retiring software the business no longer needs"
// Ours, printed from the slots below, definition: "Draw up the plan for retiring software the business no longer needs, so that those who work on retiring software the business no longer needs reach one result by a date, and each knows their part. The result it is meant to reach is stated by the solution lifecycle decision. The work that gets there is stated by the connection record. Who does each part is stated by the configuration item record. By when each part is done is stated by the solution lifecycle decision. The money and hours it may use are stated by the spend register record. What it takes for granted is stated by nothing, because no record says what a retirement takes for granted. Whether it is on course is seen from the connection record. It is approved only by the decision rights record. It starts when a solution is adopted or a notice of end of life arrives. It reads the connection, spend register and solution lifecycle records. It is held to the decision rights record. The founder performs it. It writes the connection record. It records the solution lifecycle decision."
export const e8_5_2_5: Element = {
  id: "8.5.2.5", level: 4, parent: E8_5_2,
  pcf_id: 20798,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: SolutionLifecycleDecision, words: "retiring software the business no longer needs" }, {
    result: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Connection }, TEMPLATE_DRAFT),
    who: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    dates: proposed({ decision: SolutionLifecycleDecision }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a retirement takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Connection }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Connection, type: "stored", place: "inside" },
    { record: SolutionLifecycleDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: SolutionLifecycleDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
