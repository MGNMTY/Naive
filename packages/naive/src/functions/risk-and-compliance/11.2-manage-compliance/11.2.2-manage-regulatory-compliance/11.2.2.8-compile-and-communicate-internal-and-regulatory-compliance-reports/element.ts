import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_2, E11_2_2_6 } from "../../../handles.ts";
import { ComplianceCalendarDocumentDocument, Founder, ObligationsDue, ObligationsDueComputation, PayFeeRequest } from "../../../../shared/owed.ts";
import { AuthorityNotice } from "../../../../../records/types/authority-notice.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 19596, name: "Compile and communicate internal and regulatory compliance reports"
// APQC PCF 8.0, element 19596, definition: "Submitting compliance reports to regulatory agencies. These reports can be made to environmental, securities, or human resources agencies as stipulated by the local governing body."
// Ours, printed from the slots below, name: "File the report on compliance with each authority's rules"
// Ours, printed from the slots below, definition: "File the report on compliance with each authority's rules, so that its readers know how compliance with each authority's rules stands, and can trust the figures without asking again. Who reads it is stated by the filing record. What they decide with it is stated by the authority notice record. The period it covers is stated by the filing record. What it says is stated by the filing record and the compliance calendar document record. Its figures come from the obligation record and obligations due, which activity 11.2.2.6 computes. When it is due is stated by the filing record. Who stands behind it is stated by the filing record. It starts when the obligation record is written or the obligations due record is written. It reads the obligation, obligations due and publication policy records. It is held to the publication policy and decision rights records. The founder performs it. It writes the filing record. It raises a request to pay fee. It compiles compliance calendar document."
export const e11_2_2_8: Element = {
  id: "11.2.2.8", level: 4, parent: E11_2_2,
  pcf_id: 19596,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("file", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Filing, words: "compliance with each authority's rules" }, {
    readers: proposed({ record: Filing }, TEMPLATE_DRAFT),
    decides: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    period: proposed({ record: Filing }, TEMPLATE_DRAFT),
    content: proposed([{ record: Filing }, { record: ComplianceCalendarDocumentDocument }], TEMPLATE_DRAFT),
    source: proposed([{ record: Obligation }, { computed: ObligationsDueComputation, from: E11_2_2_6 }], TEMPLATE_DRAFT),
    due: proposed({ record: Filing }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Filing }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Filing, type: "stored", place: "inside" },
    { record: ComplianceCalendarDocumentDocument, type: "compiled", place: "inside" },
    { record: PayFeeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: ObligationsDue, place: "inside" },
    { record: PublicationPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E11_2_2 },
    { ref: DecisionRights, source: E11_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
