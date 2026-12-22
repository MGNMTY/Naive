// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_2, E9_2_1 } from "./handles.ts";
import { E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CreditScoreComputation } from "../../metamodel/owed-computations.ts";
import { CreditPolicyControl } from "../../metamodel/owed-controls.ts";
import { CreditDecision } from "../../metamodel/owed-decisions.ts";
import { CreditAndCollectionReportDocument } from "../../metamodel/owed-documents.ts";
import { CreditScore, CustomerAccount, Receivables } from "../../metamodel/owed-records.ts";
import { AccountStatusRequest } from "../../metamodel/owed-requests.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { CreditReviewDue, CustomerTermsRequested } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10742, name: "Process customer credit"
// APQC PCF 8.0, element 10742, definition: "Evaluating and processing requests for advances. Evaluate credit requests by customers requiring loans to buy products/services."
export const e9_2_1: Element = {
  id: "9.2.1", level: 3, parent: E9_2,
  pcf_id: 10742,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CreditDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: CreditScore, type: "computed", place: "inside", by: CreditScoreComputation },
    { record: CreditAndCollectionReportDocument, type: "compiled", place: "inside" },
    { record: AccountStatusRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: CreditPolicyControl, source: E9 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: CustomerTermsRequested },
    { kind: "schedule", ref: CreditReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10789, name: "Establish credit policies"
// APQC PCF 8.0, element 10789, definition: "Creating guidelines for providing advances. Set up credit standards, credit terms, and collection policies."
export const e9_2_1_1: Element = {
  id: "9.2.1.1", level: 4, parent: E9_2_1,
  pcf_id: 10789,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Receivables, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10790, name: "Analyze/Approve new account applications"
// APQC PCF 8.0, element 10790, definition: "Checking and accepting new requests based on eligibility criteria. Analyze the status of applicants and requirements to be met for a new account."
export const e9_2_1_2: Element = {
  id: "9.2.1.2", level: 4, parent: E9_2_1,
  pcf_id: 10790,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CreditDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: CreditScore, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CreditPolicyControl, source: E9_2_1 },
    { ref: DecisionRights, source: E9_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14187, name: "Analyze credit scoring history"
// APQC PCF 8.0, element 14187, definition: "Reviewing past credit scores to determine the if a line of credit will be extended to potential customers. This could also include extending additional credit to existing accounts."
export const e9_2_1_3: Element = {
  id: "9.2.1.3", level: 4, parent: E9_2_1,
  pcf_id: 14187,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CreditScore, type: "computed", place: "inside", by: CreditScoreComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14188, name: "Forecast credit scoring requirement"
// APQC PCF 8.0, element 14188, definition: "Planning credit score requirements based on established credit policies."
export const e9_2_1_4: Element = {
  id: "9.2.1.4", level: 4, parent: E9_2_1,
  pcf_id: 14188,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("forecast", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CreditScore, type: "computed", place: "inside", by: CreditScoreComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CreditPolicyControl, source: E9_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10791, name: "Review existing accounts"
// APQC PCF 8.0, element 10791, definition: "Evaluating existing account holders and their past performance. Regularly review existing accounts to get the required information about the status at present."
export const e9_2_1_5: Element = {
  id: "9.2.1.5", level: 4, parent: E9_2_1,
  pcf_id: 10791,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CreditDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: CreditScore, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: CreditPolicyControl, source: E9_2_1 },
    { ref: DecisionRights, source: E9_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to get the required information about the status at present", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10792, name: "Produce credit/collection reports"
// APQC PCF 8.0, element 10792, definition: "Preparing account payable reports about payments to be made according to accounting rules and principles, and providing the reports to management."
export const e9_2_1_6: Element = {
  id: "9.2.1.6", level: 4, parent: E9_2_1,
  pcf_id: 10792,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CreditAndCollectionReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: CreditScore, place: "inside" },
    { record: CreditDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10793, name: "Reinstate or suspend accounts based on credit policies"
// APQC PCF 8.0, element 10793, definition: "Closing or restarting accounts according to changes made in credit policies."
export const e9_2_1_7: Element = {
  id: "9.2.1.7", level: 4, parent: E9_2_1,
  pcf_id: 10793,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("reinstate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AccountStatusRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CreditDecision, place: "inside" },
    { record: Receivables, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CreditPolicyControl, source: E9_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
