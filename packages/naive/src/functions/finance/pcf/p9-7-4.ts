// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_3_4, E9_7, E9_7_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { IssuerExposureComputation } from "../../metamodel/owed-computations.ts";
import { InvestmentPolicyControl } from "../../metamodel/owed-controls.ts";
import { DebtAndInvestmentReportDocument } from "../../metamodel/owed-documents.ts";
import { IssuerExposure, Relationship } from "../../metamodel/owed-records.ts";
import { CommitRelationshipRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { FinancialInstrumentSigned, IntakeFinished, RaiseOpened, RestructuringDecided } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Exit } from "../../../records/types/exit.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { FounderAgreement } from "../../../records/types/founder-agreement.record.ts";
import { FundTerms } from "../../../records/types/fund-terms.record.ts";
import { FundThesis } from "../../../records/types/fund-thesis.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10761, name: "Manage debt and investment"
// APQC PCF 8.0, element 10761, definition: "Taking care of the organization's financial position. Manage its loans or debts from different sources and investments. Leverage the most profitable options to balance the financial position in the market."
export const e9_7_4: Element = {
  id: "9.7.4", level: 3, parent: E9_7,
  pcf_id: 10761,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: Ownership, type: "stored", place: "inside" },
    { record: Raise, type: "stored", place: "inside" },
    { record: FundThesis, type: "stored", place: "inside" },
    { record: FundTerms, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: IssuerExposure, type: "computed", place: "inside", by: IssuerExposureComputation },
    { record: DebtAndInvestmentReportDocument, type: "compiled", place: "inside" },
    { record: CommitRelationshipRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Raise, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Exit, place: "inside" },
    { record: People, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: FounderAgreement, source: BUSINESS },
    { ref: InvestmentPolicyControl, source: E9 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: RaiseOpened },
    { kind: "event", ref: FinancialInstrumentSigned },
    { kind: "event", ref: RestructuringDecided },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 14079, name: "Establish investment policy"
// APQC PCF 8.0, element 14079, definition: "Developing and instituting principles that the organization ill use in making investments."
export const e9_7_4_1: Element = {
  id: "9.7.4.1", level: 4, parent: E9_7_4,
  pcf_id: 14079,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: FundThesis, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Risk, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10908, name: "Manage financial intermediary relationships"
// APQC PCF 8.0, element 10908, definition: "Maintaining smooth relations with financial investment banks that help availing loans and services."
export const e9_7_4_2: Element = {
  id: "9.7.4.2", level: 4, parent: E9_7_4,
  pcf_id: 10908,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CommitRelationshipRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Raise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10909, name: "Manage liquidity"
// APQC PCF 8.0, element 10909, definition: "Managing and maintaining enough liquidity in form of cash and cash equivalents in the business to meet urgent and timely requirements"
export const e9_7_4_3: Element = {
  id: "9.7.4.3", level: 4, parent: E9_7_4,
  pcf_id: 10909,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: DebtAndInvestmentReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneySummary, place: "inside" },
    { record: Forecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InvestmentPolicyControl, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet urgent", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10910, name: "Manage issuer exposure"
// APQC PCF 8.0, element 10910, definition: "Managing the exposure incurred by the issuer for providing credit to the borrower."
export const e9_7_4_4: Element = {
  id: "9.7.4.4", level: 4, parent: E9_7_4,
  pcf_id: 10910,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: IssuerExposure, type: "computed", place: "inside", by: IssuerExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InvestmentPolicyControl, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10911, name: "Process and oversee debt and investment transactions"
// APQC PCF 8.0, element 10911, definition: "Tracking loans taken and money invested in different options. Arrange and supervise loans from banks and individuals and investments in different available and profitable options."
export const e9_7_4_5: Element = {
  id: "9.7.4.5", level: 4, parent: E9_7_4,
  pcf_id: 10911,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: Raise, type: "stored", place: "inside" },
    { record: FundTerms, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Raise, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Exit, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: FundThesis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_7_4 },
    { ref: FounderAgreement, source: E9_7_4 },
    { ref: InvestmentPolicyControl, source: E9_7_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10912, name: "Process and oversee foreign currency transactions"
// APQC PCF 8.0, element 10912, definition: "Arranging and supervising foreign exchange rate changes to avoid loss on foreign-currency transactions."
export const e9_7_4_6: Element = {
  id: "9.7.4.6", level: 4, parent: E9_7_4,
  pcf_id: 10912,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FinancialInstrument, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to avoid loss on foreign - currency transactions", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10913, name: "Produce debt and investment accounting transaction reports"
// APQC PCF 8.0, element 10913, definition: "Creating transactions report of loans and investments. Prepare and maintain records of loans and investment transactions."
export const e9_7_4_7: Element = {
  id: "9.7.4.7", level: 4, parent: E9_7_4,
  pcf_id: 10913,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: Ownership, type: "stored", place: "inside" },
    { record: DebtAndInvestmentReportDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Ownership, place: "inside" },
    { record: Raise, place: "inside" },
    { record: People, place: "inside" },
    { record: IssuerExposure, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: FounderAgreement, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14210, name: "Process and oversee interest rate transactions"
// APQC PCF 8.0, element 14210, definition: "Supervising the interest paid or received by the organization. Arrange and supervise interest rate swap transactions to manage exposure to fluctuations in interest rates. Or attain a marginally lower rate of interest than could be gained through a swap."
export const e9_7_4_8: Element = {
  id: "9.7.4.8", level: 4, parent: E9_7_4,
  pcf_id: 14210,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: FinancialInstrument, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to manage exposure to fluctuations in interest rates", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
