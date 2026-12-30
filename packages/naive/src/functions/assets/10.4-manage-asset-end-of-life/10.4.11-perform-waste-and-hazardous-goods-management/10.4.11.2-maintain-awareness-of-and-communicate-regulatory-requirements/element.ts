import { E10_4_11, E10_4_11_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ObligationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, HazardousWasteAndTransportRulesControl, RegisterObligationRequest } from "../../../../shared/owed.ts";
import { HazardousSubstance } from "../../../../../records/types/hazardous-substance.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 12181, name: "Maintain awareness of and communicate regulatory requirements"
// APQC PCF 8.0, element 12181, definition: "Understanding and communicating hazardous material regulatory requirements."
// Ours, printed from the slots below, name: "Track and pass on the obligations on each hazardous material"
// Ours, printed from the slots below, definition: "Track and pass on the obligations on each hazardous material, so that the business does what it must about each hazardous material, and can show that it did. What must or must not be done is stated by the obligation record and a request to register obligation that activity 10.4.11.2 raises. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record. What follows when it is not kept is stated by the obligation record. It starts when the hazardous substance record is written. It reads the hazardous substance and obligation records. It is held to the hazardous waste and transport rules record. The assets agent performs it. It writes the request record. It raises a request to register obligation."
export const e10_4_11_2: Element = {
  id: "10.4.11.2", level: 4, parent: E10_4_11,
  pcf_id: 12181,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("track and pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "each hazardous material" }, {
    says: proposed([{ record: Obligation }, { request: RegisterObligationRequest, raised_by: E10_4_11_2 }], TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RegisterObligationRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HazardousSubstance, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: HazardousWasteAndTransportRulesControl, source: E10_4_11 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
