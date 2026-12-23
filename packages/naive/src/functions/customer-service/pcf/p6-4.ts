// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_4_5, E6_5_5 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Recall } from "../../../records/types/recall.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const RecallEffectivenessComputation = owed("recall-effectiveness", "computation", "a computation with no module yet");
const RecallPerformanceComputation = owed("recall-performance", "computation", "a computation with no module yet");
const RecallNoticeDocument = owed("recall-notice", "document-kind", "a document kind with no module yet", "recall notice");
const RecallReportDocument = owed("recall-report", "document-kind", "a document kind with no module yet", "recall report");
const ProductRegistration = owed("product-registration", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20110, name: "Manage product recalls and regulatory audits"
// APQC PCF 8.0, element 20110, definition: "Removing defective products from the distribution chain. Participate in audits from watchdog agencies."
// Ours, printed from the slots below, name: "Manage the process for recalling an unsafe product"
// Ours, printed from the slots below, definition: "Manage the process for recalling an unsafe product, so that recalling an unsafe product comes out the same way each time, whoever does the work. What starts it is stated by the support case record, the bug record and the risk record. What it takes in is stated by the product record, the product registration record and the sales order record. The steps are stated by the process record. The rules it is held to are stated by the obligation record, the decision rights record and the publication policy record. What comes out is stated by the recall record, the recall notice record and the recall report record. Whether it goes right is seen from recall effectiveness, which process 6.4.5 computes and recall performance, which process 6.5.5 computes. Who answers for it is stated by the process record. Its other object is the assessment of recall work under a regulator's audit, so that whether recall work under a regulator's audit is good enough is known from evidence, and something is done about it. What is looked at is stated by the audit record. It is held against the audit record. The evidence is stated by the recall record and the recall report record. What was found is stated by the audit finding record. Who judges is stated by the audit record. What is done about it is stated by the corrective action record. It starts when support cases show a hazard in units customers hold, bugs show a hazard in units customers hold, a regulator shows a hazard in units customers hold, a recall is opened, new evidence on a recall's hazard arrives, a recall's hazard is assessed, an obligation names a report and its date, a period passes while a recall is open, a recall's effectiveness reaches the line set when it was started or the regulator closes a recall. It reads the product, bug, product registration, sales order, marketing brand, relationship, risk, support case, return authorisation and obligation records. It is held to the risk assessment under the international consumer product safety standard, publication policy, consent, obligation and decision rights records. The customer service agent performs it. It writes the recall record. It records the start recall and end recall decisions. It raises a request to stop distribution, a request to record risk, a request to file report and a press release request. It computes recall effectiveness. It compiles recall report and recall notice."
export const e6_4: Element = {
  id: "6.4", level: 2, parent: E6,
  pcf_id: 20110,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Recall, words: "recalling an unsafe product" }, {
    start: proposed([{ record: SupportCase }, { record: Bug }, { record: Risk }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Product }, { record: ProductRegistration }, { record: SalesOrder }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: DecisionRights }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    result: proposed([{ record: Recall }, { record: RecallNoticeDocument }, { record: RecallReportDocument }], TEMPLATE_DRAFT),
    watched: proposed([{ computed: RecallEffectivenessComputation, from: E6_4_5 }, { computed: RecallPerformanceComputation, from: E6_5_5 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(AssessmentTemplate, { of: Audit, words: "recall work under a regulator's audit" }, {
      of: proposed({ record: Audit }, TEMPLATE_DRAFT),
      against: proposed({ record: Audit }, TEMPLATE_DRAFT),
      evidence: proposed([{ record: Recall }, { record: RecallReportDocument }], TEMPLATE_DRAFT),
      found: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
      by: proposed({ record: Audit }, TEMPLATE_DRAFT),
      next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
