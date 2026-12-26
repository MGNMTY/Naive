import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ObligationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../handles.ts";
import { RiskAndComplianceAgent } from "../../../../shared/owed.ts";
import { Filing } from "../../../../../records/types/filing.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { ObligationAssessment } from "../../../../../records/types/obligation-assessment.record.ts";
import { Ownership } from "../../../../../records/types/ownership.record.ts";
import { Permit } from "../../../../../records/types/permit.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 16465, name: "Identify applicable regulatory requirements"
// APQC PCF 8.0, element 16465, definition: "Determining the regulatory requirements that are most appropriate for the organization. Identify goals in order to follow the appropriate rules and regulations, guidelines, and strategies."
// Ours, printed from the slots below, name: "Identify the obligations on anything the business owns, rents or is licensed to do"
// Ours, printed from the slots below, definition: "Identify the obligations on anything the business owns, rents or is licensed to do, so that the business does what it must about anything the business owns, rents or is licensed to do, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record, the ownership record, the lease record, the permit record, the tax registration record and the legal matter record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record and the filing record. What follows when it is not kept is stated by the obligation record. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the ownership, tax registration, permit, lease and legal matter records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the obligation assessment and obligation records."
export const e11_2_2_2: Element = {
  id: "11.2.2.2", level: 4, parent: E11_2_2,
  pcf_id: 16465,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.58), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "anything the business owns, rents or is licensed to do" }, {
    says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed([{ record: Obligation }, { record: Ownership }, { record: Lease }, { record: Permit }, { record: TaxRegistration }, { record: LegalMatter }], TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed([{ record: Obligation }, { record: Filing }], TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ObligationAssessment, type: "stored", place: "inside" }, { record: Obligation, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Ownership, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Permit, place: "inside" },
    { record: Lease, place: "inside" },
    { record: LegalMatter, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("follow the appropriate rules", DEFINITION_CUE, 0.82, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
