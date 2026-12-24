import { E8_6_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20856, name: "Verify change/release implementation success"
// APQC PCF 8.0, element 20856, definition: "Confirming that the release has met expectations."
// Ours, printed from the slots below, name: "Judge the performance of a release now in use"
// Ours, printed from the slots below, definition: "Judge the performance of a release now in use, so that where a release now in use falls short is seen while there is still time to act. What was expected is stated by the change request record. What happened is stated by the software release record. How far apart the two are is the software release record. Why they differ is stated by the incident record. What is done about it is stated by the software release record. It starts when an approved change's window opens. It reads the software release and change request records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_8: Element = {
  id: "8.6.4.8", level: 4, parent: E8_6_4,
  pcf_id: 20856,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("judge", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SoftwareRelease, words: "a release now in use" }, {
    expected: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    happened: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    gap: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
