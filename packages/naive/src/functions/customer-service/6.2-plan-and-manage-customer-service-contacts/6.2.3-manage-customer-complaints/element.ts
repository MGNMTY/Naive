import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { E6, E6_2, E6_5_5 } from "../../handles.ts";
import { E3_3_5, E3_3_6 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { IssueTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ComplaintAnalysis, ComplaintAnalysisComputation, CustomerServiceAgent, FileBugRequest, InternationalComplaintsHandlingStandardControl, PayRedressRequest, RedressDecision, ReplyDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Activity } from "../../../../records/types/activity.record.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const RequestClassedAsComplaint = owed("request-classed-as-complaint", "trigger", "an event with no module yet", "a customer request is classed as a complaint");
const CaseReclassedAsComplaint = owed("case-reclassed-as-complaint", "trigger", "an event with no module yet", "a support case is reclassed as a complaint");

// APQC PCF 8.0, element 10389, name: "Manage customer complaints"
// APQC PCF 8.0, element 10389, definition: "Obtaining customer complaints online or by phone. Direct these complaints to higher- level representatives as appropriate. Resolve them. Respond to customers."
// Ours, printed from the slots below, name: "Manage each issue with anything a customer complains about"
// Ours, printed from the slots below, definition: "Manage each issue with anything a customer complains about, so that what has gone wrong with anything a customer complains about is put right, and does not come back. What went wrong is stated by the support case record. Whom it harms, and how badly, is stated by the support case record. Why it happened is stated by the support case record and the bug record. What puts it right is stated by the redress decision. Who answers for it is stated by the support case record. That it is over is shown by the support case record. It starts when a customer request is classed as a complaint or a support case is reclassed as a complaint. It reads the request, activity, support policy, product, bug, obligation, risk, knowledge article, relationship and metric records. It is held to the support policy, decision rights and international complaints handling standard records. The customer service agent performs it. It writes the support case, knowledge article and metric reading records. It records the redress decision. It raises a request to pay redress and a request to file bug. It computes complaint analysis. It compiles reply."
export const e6_2_3: Element = {
  id: "6.2.3", level: 3, parent: E6_2,
  pcf_id: 10389,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IssueTemplate, { of: SupportCase, words: "anything a customer complains about" }, {
    what: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    harmed: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    cause: proposed([{ record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    fix: proposed({ decision: RedressDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SupportCase, type: "stored", place: "inside" },
    { record: RedressDecision, type: "stored", place: "inside" },
    { record: ReplyDocument, type: "compiled", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: ComplaintAnalysis, type: "computed", place: "inside", by: ComplaintAnalysisComputation },
    { record: PayRedressRequest, type: "stored", place: "inside" },
    { record: FileBugRequest, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Request, place: "inside" },
    { record: Activity, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Metric, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RequestClassedAsComplaint },
    { kind: "event", ref: CaseReclassedAsComplaint },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_3_5,"kind":"input"},{"to":E6_5_5,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
