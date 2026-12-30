import { BUSINESS } from "../../../../core/element-id.ts";
import { E6, E6_2, E6_2_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ReportTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { CustomerServiceAgent, FileReportRequest, IncidentReportDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const NotifyStakeholdersRequest = owed("notify-stakeholders", "request", "a request kind with no module yet", "notify stakeholders");
const CaseMetReportingObligation = owed("case-met-reporting-obligation", "trigger", "an event with no module yet", "a support case meets an obligation to report");
const RecallMetReportingObligation = owed("recall-met-reporting-obligation", "trigger", "an event with no module yet", "a recall meets an obligation to report");

// APQC PCF 8.0, element 12840, name: "Report incidents and risks to regulatory bodies"
// APQC PCF 8.0, element 12840, definition: "Notifying all stakeholders, legal, and industry regulatory bodies of the incidents and risks related to a return or recall, if needed."
// Ours, printed from the slots below, name: "Prepare the report on a harm or danger a regulator must hear of"
// Ours, printed from the slots below, definition: "Prepare the report on a harm or danger a regulator must hear of, so that its readers know how a harm or danger a regulator must hear of stands, and can trust the figures without asking again. Who reads it is stated by the obligation record and a request to notify stakeholders that process 6.2.5 raises. What they decide with it is stated by nothing, because no record says what a regulator will decide with it. The period it covers is stated by nothing, because the report covers one incident and not a stretch of time. What it says is stated by the incident report record. Its figures come from the support case record, the recall record and the risk record. When it is due is stated by the obligation record. Who stands behind it is stated by the decision rights record. It starts when a support case meets an obligation to report or a recall meets an obligation to report. It reads the support case, recall, obligation, risk and product records. It is held to the obligation and decision rights records. The customer service agent performs it. It writes the request record. It raises a request to file report and a request to notify stakeholders. It compiles incident report."
export const e6_2_5: Element = {
  id: "6.2.5", level: 3, parent: E6_2,
  pcf_id: 12840,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.56), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: IncidentReportDocument, words: "a harm or danger a regulator must hear of" }, {
    readers: proposed([{ record: Obligation }, { request: NotifyStakeholdersRequest, raised_by: E6_2_5 }], TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what a regulator will decide with it" }, TEMPLATE_DRAFT),
    period: proposed({ none: "the report covers one incident and not a stretch of time" }, TEMPLATE_DRAFT),
    content: proposed({ record: IncidentReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: SupportCase }, { record: Recall }, { record: Risk }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: IncidentReportDocument, type: "compiled", place: "inside" },
    { record: FileReportRequest, type: "stored", place: "inside" },
    { record: NotifyStakeholdersRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Recall, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Obligation, source: E6 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CaseMetReportingObligation },
    { kind: "event", ref: RecallMetReportingObligation },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
