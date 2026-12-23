// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_9, E9_9_1, E9_9_2, E9_9_2_6 } from "./handles.ts";
import { E13_4_3 } from "../../capabilities/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate, PlanTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TaxComplianceComputation = owed("tax-compliance", "computation", "a computation with no module yet");
const TaxStrategyDecision = owed("tax-strategy", "decision", "a decision kind with no module yet", "tax strategy");
const TaxReturnDocument = owed("tax-return", "document-kind", "a document kind with no module yet", "tax return");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const ObligationRequest = owed("obligation", "request", "a request kind with no module yet", "record the obligation a tax registration creates");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const TaxJurisdictionAdded = owed("tax-jurisdiction-added", "trigger", "an event with no module yet", "sales, staff or a legal entity start in a new tax jurisdiction");
const YearStarted = owed("year-started", "trigger", "a schedule with no module yet", "the year starts");

// APQC PCF 8.0, element 10765, name: "Develop tax strategy and plan"
// APQC PCF 8.0, element 10765, definition: "Setting targets for periodic tax liabilities. Assess the tax impact of various activities such as the acquisition or disposal of fixed assets or a deliberate change in number of employee."
// Ours, printed from the slots below, name: "Set the strategy for where and how the business is taxed"
// Ours, printed from the slots below, definition: "Set the strategy for where and how the business is taxed, so that the separate choices about where and how the business is taxed pull the same way. The goal it serves is stated by nothing, because the design gives the tax strategy no goal to serve. What stands in the way is stated by the obligation record. The approach chosen is stated by the tax strategy decision. What it chooses not to do is stated by the tax strategy decision. Why it should work is stated by the ownership record, the industry anatomy record and the forecast record. Whether it works is seen from tax compliance, which activity 9.9.2.6 computes. It is settled, and changed, only by the decision rights record. Its other object is the plan for paying tax everywhere the business works, so that those who work on paying tax everywhere the business works reach one result by a date, and each knows their part. The result it is meant to reach is stated by the tax strategy decision. The work that gets there is stated by the tax strategy decision. Who does each part is stated by the process record. By when each part is done is stated by the obligation record and the tax registration record. The money and hours it may use are stated by nothing, because the design says nothing on the money and hours the tax plan may take. What it takes for granted is stated by the forecast record. Whether it is on course is seen from tax compliance, which activity 9.9.2.6 computes. It is approved only by the decision rights record. It starts when the intake of a new business is finished, sales, staff or a legal entity start in a new tax jurisdiction or the year starts. It reads the ownership, industry anatomy, product, people, obligation, forecast and customer account records. It is held to the decision rights record. The finance agent performs it. It writes the tax registration record. It records the tax strategy decision. It raises a request to record the obligation a tax registration creates."
export const e9_9_1: Element = {
  id: "9.9.1", level: 3, parent: E9_9,
  pcf_id: 10765,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: TaxRegistration, words: "where and how the business is taxed" }, {
    end: proposed({ none: "the design gives the tax strategy no goal to serve" }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    approach: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Ownership }, { record: IndustryAnatomy }, { record: Forecast }], TEMPLATE_DRAFT),
    progress: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PlanTemplate, { of: TaxRegistration, words: "paying tax everywhere the business works" }, {
      result: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
      work: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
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
    { record: TaxStrategyDecision, type: "stored", place: "inside" },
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

// APQC PCF 8.0, element 10927, name: "Develop foreign, national, state, and local tax strategy"
// APQC PCF 8.0, element 10927, definition: "Developing a tax strategy for foreign, national, state, local administration. Set up tax strategies for foreign trade in imports and exports and at national, state, and local level."
// Ours, printed from the slots below, name: "Choose the strategy for paying tax in each country, state and town"
// Ours, printed from the slots below, definition: "Choose the strategy for paying tax in each country, state and town, so that the separate choices about paying tax in each country, state and town pull the same way. The goal it serves is stated by nothing, because the design gives the tax strategy no goal to serve. What stands in the way is stated by the obligation record. The approach chosen is stated by the tax strategy decision. What it chooses not to do is stated by the tax strategy decision. Why it should work is stated by the ownership record, the industry anatomy record, the product record and the customer account record. Whether it works is seen from tax compliance, which activity 9.9.2.6 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, sales, staff or a legal entity start in a new tax jurisdiction or the year starts. It reads the ownership, industry anatomy, product, people, customer account and obligation records. It is held to the decision rights record. The founder performs it. It records the tax strategy decision."
export const e9_9_1_1: Element = {
  id: "9.9.1.1", level: 4, parent: E9_9_1,
  pcf_id: 10927,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Obligation, words: "paying tax in each country, state and town" }, {
    end: proposed({ none: "the design gives the tax strategy no goal to serve" }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    approach: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Ownership }, { record: IndustryAnatomy }, { record: Product }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    progress: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TaxStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Ownership, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Product, place: "inside" },
    { record: People, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_9_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10928, name: "Consolidate and optimize total tax plan"
// APQC PCF 8.0, element 10928, definition: "Combining and enhancing a rational analysis of a financial condition or plan from a tax perspective in order to align financial goals through efficient tax planning."
// Ours, printed from the slots below, name: "Draw up the plan for paying no more tax than is owed across the whole business"
// Ours, printed from the slots below, definition: "Draw up the plan for paying no more tax than is owed across the whole business, so that those who work on paying no more tax than is owed across the whole business reach one result by a date, and each knows their part. The result it is meant to reach is stated by the tax strategy decision. The work that gets there is stated by the tax strategy decision. Who does each part is stated by the process record. By when each part is done is stated by the obligation record and the tax registration record. The money and hours it may use are stated by nothing, because the design says nothing on the money and hours the tax plan may take. What it takes for granted is stated by the forecast record. Whether it is on course is seen from tax compliance, which activity 9.9.2.6 computes. It is approved only by the decision rights record. It starts when the intake of a new business is finished, sales, staff or a legal entity start in a new tax jurisdiction or the year starts. It reads the tax strategy, forecast, tax registration and obligation records. It is held to the decision rights record. The founder performs it. It records the tax strategy decision."
export const e9_9_1_2: Element = {
  id: "9.9.1.2", level: 4, parent: E9_9_1,
  pcf_id: 10928,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Obligation, words: "paying no more tax than is owed across the whole business" }, {
    result: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: TaxStrategyDecision }, TEMPLATE_DRAFT),
    who: proposed({ record: Process }, TEMPLATE_DRAFT),
    dates: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    cost: proposed({ none: "the design says nothing on the money and hours the tax plan may take" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    progress: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TaxStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxStrategyDecision, place: "inside" },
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

// APQC PCF 8.0, element 10929, name: "Maintain tax master data"
// APQC PCF 8.0, element 10929, definition: "Maintaining a master file about the rational analysis of a financial condition or plan from a tax perspective in order to align financial goals through efficient tax planning."
// Ours, printed from the slots below, name: "Keep the information about where the business is registered for tax"
// Ours, printed from the slots below, definition: "Keep the information about where the business is registered for tax, so that anyone who may see it can rely on what is on record about where the business is registered for tax. What it says is stated by the tax registration record. Where it comes from is stated by the obligation record and the tax registration record. What it is used for is stated by the tax return record. That it is right is shown by tax compliance, which activity 9.9.2.6 computes. Who may see and change it is stated by nothing, because no record says who may see or change a tax registration. How long it is kept is stated by nothing, because a tax registration has no field for how long it is kept. It starts when the tax strategy decision is taken. It reads the tax strategy, ownership, people, customer account and obligation records. It is held to the decision rights record. The finance agent performs it. It writes the tax registration record. It raises a request to record the obligation a tax registration creates."
export const e9_9_1_3: Element = {
  id: "9.9.1.3", level: 4, parent: E9_9_1,
  pcf_id: 10929,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: TaxRegistration, words: "where the business is registered for tax" }, {
    holds: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    source: proposed([{ record: Obligation }, { record: TaxRegistration }], TEMPLATE_DRAFT),
    used_for: proposed({ record: TaxReturnDocument }, TEMPLATE_DRAFT),
    correct: proposed({ computed: TaxComplianceComputation, from: E9_9_2_6 }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may see or change a tax registration" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "a tax registration has no field for how long it is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TaxRegistration, type: "stored", place: "inside" },
    { record: ObligationRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TaxStrategyDecision, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: People, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("a tax perspective in order to align financial goals through efficient tax planning", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
