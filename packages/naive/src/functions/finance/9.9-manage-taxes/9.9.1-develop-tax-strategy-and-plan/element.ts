import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4_3 } from "../../../capabilities/handles.ts";
import { E9_9, E9_9_2, E9_9_2_6 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate, StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { FinanceAgent, IntakeFinished, ObligationRequest, TaxComplianceComputation } from "../../../shared/owed.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Ownership } from "../../../../records/types/ownership.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";

const TaxJurisdictionAdded = owed("tax-jurisdiction-added", "trigger", "an event with no module yet", "sales, staff or a legal entity start in a new tax jurisdiction");
const YearStarted = owed("year-started", "trigger", "a schedule with no module yet", "the year starts");

// APQC PCF 8.0, element 10765, name: "Develop tax strategy and plan"
// APQC PCF 8.0, element 10765, definition: "Setting targets for periodic tax liabilities. Assess the tax impact of various activities such as the acquisition or disposal of fixed assets or a deliberate change in number of employee."
// Ours, printed from the slots below, name: "Set the strategy for where and how the business is taxed"
// Ours, printed from the slots below, definition: "Set the strategy for where and how the business is taxed, so that the separate choices about where and how the business is taxed pull the same way. The goal it serves is stated by nothing, because the design gives the tax strategy no goal to serve. What stands in the way is stated by the obligation record. The approach chosen is stated by the decision record. What it chooses not to do is stated by the decision record. Why it should work is stated by the ownership record, the industry anatomy record and the forecast record. Whether it works is seen from tax compliance, which activity 9.9.2.6 computes. It is settled, and changed, only by the decision rights record. Its other object is the plan for paying tax everywhere the business works, so that those who work on paying tax everywhere the business works reach one result by a date, and each knows their part. The result it is meant to reach is stated by the decision record. The work that gets there is stated by the decision record. Who does each part is stated by the process record. By when each part is done is stated by the obligation record and the tax registration record. The money and hours it may use are stated by nothing, because the design says nothing on the money and hours the tax plan may take. What it takes for granted is stated by the forecast record. Whether it is on course is seen from tax compliance, which activity 9.9.2.6 computes. It is approved only by the decision rights record. It starts when the intake of a new business is finished, sales, staff or a legal entity start in a new tax jurisdiction or the year starts. It reads the ownership, industry anatomy, product, people, obligation, forecast, customer account, tax registration, decision record and request records. It is held to the decision rights record. The finance agent performs it. It writes the tax registration, decision record and request records. It raises a request to record the obligation a tax registration creates."
export const e9_9_1: Element = {
  id: "9.9.1", level: 3, parent: E9_9,
  pcf_id: 10765,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: TaxRegistration, words: "where and how the business is taxed" }, {
    end: proposed({ none: "the design gives the tax strategy no goal to serve" }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    approach: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Ownership }, { record: IndustryAnatomy }, { record: Forecast }], TEMPLATE_DRAFT),
    progress: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PlanTemplate, { of: TaxRegistration, words: "paying tax everywhere the business works" }, {
      result: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
      work: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
      who: proposed({ record: Process }, TEMPLATE_DRAFT),
      dates: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
      cost: proposed({ none: "the design says nothing on the money and hours the tax plan may take" }, TEMPLATE_DRAFT),
      assumptions: proposed({ record: Forecast }, TEMPLATE_DRAFT),
      progress: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TaxRegistration, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: ObligationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Ownership, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Product, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Request, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: TaxJurisdictionAdded },
    { kind: "schedule", ref: YearStarted },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_9_2,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E13_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
