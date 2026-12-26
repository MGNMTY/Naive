import { E9_9_1, E9_9_2_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, TaxComplianceComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10928, name: "Consolidate and optimize total tax plan"
// APQC PCF 8.0, element 10928, definition: "Combining and enhancing a rational analysis of a financial condition or plan from a tax perspective in order to align financial goals through efficient tax planning."
// Ours, printed from the slots below, name: "Draw up the plan for paying no more tax than is owed across the whole business"
// Ours, printed from the slots below, definition: "Draw up the plan for paying no more tax than is owed across the whole business, so that those who work on paying no more tax than is owed across the whole business reach one result by a date, and each knows their part. The result it is meant to reach is stated by the tax strategy decision. The work that gets there is stated by the tax strategy decision. Who does each part is stated by the process record. By when each part is done is stated by the obligation record and the tax registration record. The money and hours it may use are stated by nothing, because the design says nothing on the money and hours the tax plan may take. What it takes for granted is stated by the forecast record. Whether it is on course is seen from tax compliance, which activity 9.9.2.6 computes. It is approved only by the decision rights record. It starts when the intake of a new business is finished, sales, staff or a legal entity start in a new tax jurisdiction or the year starts. It reads the tax strategy, forecast, tax registration and obligation records. It is held to the decision rights record. The founder performs it. It records the tax strategy decision."
export const e9_9_1_2: Element = {
  id: "9.9.1.2", level: 4, parent: E9_9_1,
  pcf_id: 10928,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Obligation, words: "paying no more tax than is owed across the whole business" }, {
    result: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    work: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    who: proposed({ record: Process }, TEMPLATE_DRAFT),
    dates: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    cost: proposed({ none: "the design says nothing on the money and hours the tax plan may take" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    progress: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DecisionRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_9_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("align financial goals through efficient tax planning", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
