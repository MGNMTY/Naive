// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_5_1_2, E6_5_2_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ComplaintSatisfactionComputation = owed("complaint-satisfaction", "computation", "a computation with no module yet");
const HandlingSatisfactionComputation = owed("handling-satisfaction", "computation", "a computation with no module yet");
const IncidentReportDocument = owed("incident-report", "document-kind", "a document kind with no module yet", "incident report");
const ReplyDocument = owed("reply", "document-kind", "a document kind with no module yet", "reply");
const HelpArticle = owed("help-article", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10379, name: "Plan and manage customer service contacts"
// APQC PCF 8.0, element 10379, definition: "Planning and administering workforce operations for customer service provision by taking care of customer services requests/inquiries, as well as the complaints. Suggested KPIs"
// Ours, printed from the slots below, name: "Manage the process for handling every contact from a customer"
// Ours, printed from the slots below, definition: "Manage the process for handling every contact from a customer, so that handling every contact from a customer comes out the same way each time, whoever does the work. What starts it is stated by the request record and the activity record. What it takes in is stated by the support policy record, the product record, the help article record and the relationship record. The steps are stated by the support policy record and the process record. The rules it is held to are stated by the support policy record, the obligation record and the decision rights record. What comes out is stated by the support case record, the reply record, the return authorisation record and the incident report record. Whether it goes right is seen from the support case record, handling satisfaction, which activity 6.5.1.2 computes and complaint satisfaction, which activity 6.5.2.2 computes. Who answers for it is stated by the process record. It starts when a period starts, the contact forecast moves past capacity, a customer request opens on a support channel, a question cluster's help article is approved and its open requests wait, a customer request is classed as a complaint, a support case is reclassed as a complaint, a customer asks to return goods, a support case meets an obligation to report or a recall meets an obligation to report. It reads the team plan, knowledge article, question cluster, request, activity, bug, support policy, sales order, relationship, recall, obligation, risk and product records. It is held to the consent, publication policy, international complaints handling standard, support policy, obligation and decision rights records. The customer service agent performs it. It writes the support case, help article and return authorisation records. It records the redress and refund decisions. It raises a staff schedule request, a request to route to owner, a request to open opportunity, a request to pay redress, a request to file bug, a request to refund payment, a request to receive stock, a request to file report and a request to notify stakeholders. It computes contact forecast, workforce utilization and complaint analysis. It compiles reply and incident report."
export const e6_2: Element = {
  id: "6.2", level: 2, parent: E6,
  pcf_id: 10379,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SupportCase, words: "handling every contact from a customer" }, {
    start: proposed([{ record: Request }, { record: Activity }], TEMPLATE_DRAFT),
    uses: proposed([{ record: SupportPolicy }, { record: Product }, { record: HelpArticle }, { record: Relationship }], TEMPLATE_DRAFT),
    steps: proposed([{ record: SupportPolicy }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed([{ record: SupportPolicy }, { record: Obligation }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: SupportCase }, { record: ReplyDocument }, { record: ReturnAuthorisation }, { record: IncidentReportDocument }], TEMPLATE_DRAFT),
    watched: proposed([{ record: SupportCase }, { computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, { computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
