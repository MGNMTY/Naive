import { E8_6_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ObligationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentStandardsDecision, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 20842, name: "Confirm change/release compliance"
// APQC PCF 8.0, element 20842, definition: "Ensure that change/release meets change guidelines set by the organization."
// Ours, printed from the slots below, name: "Confirm the obligations on a planned IT change"
// Ours, printed from the slots below, definition: "Confirm the obligations on a planned IT change, so that the business does what it must about a planned IT change, and can show that it did. What must or must not be done is stated by the obligation record, the publication policy record and the deployment standards decision. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record and the change request record. That it was kept is shown by the change request record. What follows when it is not kept is stated by the obligation record. It starts when a change is planned. It reads the change request and obligation records. It is held to the publication policy record. The IT agent performs it. It writes the change request record."
export const e8_6_3_2: Element = {
  id: "8.6.3.2", level: 4, parent: E8_6_3,
  pcf_id: 20842,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ObligationTemplate, { of: ChangeRequest, words: "a planned IT change" }, {
    says: proposed([{ record: Obligation }, { record: PublicationPolicy }, { decision: DeploymentStandardsDecision }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    shown: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E8_6_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
