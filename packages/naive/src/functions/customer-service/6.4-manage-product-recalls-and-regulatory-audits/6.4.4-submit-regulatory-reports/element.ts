import { E13_6_7 } from "../../../capabilities/handles.ts";
import { E6, E6_4, E6_4_5 } from "../../handles.ts";
import { E12_4_4 } from "../../../external-relationships/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ReportTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { CustomerServiceAgent, FileReportRequest, RecallReportDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const ObligationNamedReport = owed("obligation-named-report", "trigger", "an event with no module yet", "an obligation names a report and its date");

// APQC PCF 8.0, element 20114, name: "Submit regulatory reports"
// APQC PCF 8.0, element 20114, definition: "Creating and delivering reports to regulatory agencies to provide details about handling product recalls."
// Ours, printed from the slots below, name: "Prepare the report on a recall that a regulator must hear of"
// Ours, printed from the slots below, definition: "Prepare the report on a recall that a regulator must hear of, so that its readers know how a recall that a regulator must hear of stands, and can trust the figures without asking again. Who reads it is stated by the obligation record. What they decide with it is stated by nothing, because no record says what a regulator will decide with it. The period it covers is stated by nothing, because the report covers one recall and not a stretch of time. What it says is stated by the recall report record. Its figures come from the recall record and the risk record. When it is due is stated by the obligation record. Who stands behind it is stated by the decision rights record. It starts when an obligation names a report and its date. It reads the recall, obligation and risk records. It is held to the obligation record. The customer service agent performs it. It writes the request record. It raises a request to file report. It compiles recall report."
export const e6_4_4: Element = {
  id: "6.4.4", level: 3, parent: E6_4,
  pcf_id: 20114,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: RecallReportDocument, words: "a recall that a regulator must hear of" }, {
    readers: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what a regulator will decide with it" }, TEMPLATE_DRAFT),
    period: proposed({ none: "the report covers one recall and not a stretch of time" }, TEMPLATE_DRAFT),
    content: proposed({ record: RecallReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Recall }, { record: Risk }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RecallReportDocument, type: "compiled", place: "inside" },
    { record: FileReportRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Recall, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Obligation, source: E6 }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ObligationNamedReport }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_7,"kind":"input"},{"to":E6_4_5,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E11_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
