// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_1, E6_2_1, E6_2_2, E6_2_3, E6_2_3_5, E6_3_2, E6_3_4 } from "./handles.ts";
import { E8_1_6, E8_7_3 } from "../../it/pcf/handles.ts";
import { E3_3_6, E3_5_2 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_3_4, E5_4_1, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { PolicyTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ComplaintAnalysisComputation = owed("complaint-analysis", "computation", "a computation with no module yet");
const InternationalComplaintsHandlingStandardControl = owed("international-complaints-handling-standard", "control", "a rule the function views name, with no module yet", "international complaints handling standard");
const ReplyDocument = owed("reply", "document-kind", "a document kind with no module yet", "reply");
const HelpArticle = owed("help-article", "record-type", "the function views name it; its schema is not built");
const WarrantyPerformance = owed("warranty-performance", "record-type", "a derived record type with no module yet");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ObligationChanged = owed("obligation-changed", "trigger", "an event with no module yet", "an obligation changes");
const ServiceExperienceAccepted = owed("service-experience-accepted", "trigger", "an event with no module yet", "the customer service experience is accepted");
const WarrantyChangeDecided = owed("warranty-change-decided", "trigger", "an event with no module yet", "a decision from evaluating warranty performance asks for a change");

// APQC PCF 8.0, element 10382, name: "Define customer service policies and procedures"
// APQC PCF 8.0, element 10382, definition: "Develop policies and procedures for delivering customer service, including handling customer complaints, resolving issues, and maintaining customer records."
// Ours, printed from the slots below, name: "Write the policy on complaints, refunds, returns and warranty claims"
// Ours, printed from the slots below, definition: "Write the policy on complaints, refunds, returns and warranty claims, so that every case of complaints, refunds, returns and warranty claims is decided the same way, without asking each time. The rules are stated by the support policy record. Whom and what they bind is stated by the support policy record. The figures it fixes are stated by the support policy record. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from the support case record and the return authorisation record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the support policy record. Its other object is the process for handling a customer's contact from first reply to close, so that handling a customer's contact from first reply to close comes out the same way each time, whoever does the work. What starts it is stated by the activity record. What it takes in is stated by the support case record and the help article record. The steps are stated by the support policy record. The rules it is held to are stated by the support policy record and the obligation record. What comes out is stated by the support case record and the reply record. Whether it goes right is seen from the support case record and complaint analysis, which activity 6.2.3.5 computes. Who answers for it is stated by the process record. It starts when the customer service experience is accepted, an obligation changes or a decision from evaluating warranty performance asks for a change. It reads the support policy, obligation, support case and warranty performance records. It is held to the decision rights and international complaints handling standard records. The customer service agent performs it. It writes the support policy record."
export const e6_1_4: Element = {
  id: "6.1.4", level: 3, parent: E6_1,
  pcf_id: 10382,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: SupportCase, words: "complaints, refunds, returns and warranty claims" }, {
    rules: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    binds: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    limits: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed([{ record: SupportCase }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: SupportCase, words: "handling a customer's contact from first reply to close" }, {
      start: proposed({ record: Activity }, TEMPLATE_DRAFT),
      uses: proposed([{ record: SupportCase }, { record: HelpArticle }], TEMPLATE_DRAFT),
      steps: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
      rules: proposed([{ record: SupportPolicy }, { record: Obligation }], TEMPLATE_DRAFT),
      result: proposed([{ record: SupportCase }, { record: ReplyDocument }], TEMPLATE_DRAFT),
      watched: proposed([{ record: SupportCase }, { computed: ComplaintAnalysisComputation, from: E6_2_3_5 }], TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportPolicy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: WarrantyPerformance, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: InternationalComplaintsHandlingStandardControl, source: E6 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceExperienceAccepted },
    { kind: "event", ref: ObligationChanged },
    { kind: "event", ref: WarrantyChangeDecided },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E6_2_1,"kind":"control"},{"to":E6_2_3,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E3_3_6,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E5_4_1,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E6_3_4,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
