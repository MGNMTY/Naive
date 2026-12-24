import { E8_6_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentStandardsDecision, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";

// APQC PCF 8.0, element 20855, name: "Distribute software components network-wide"
// APQC PCF 8.0, element 20855, definition: "Distributing and implementing the release of changed IT solutions. Administer, implement, and install the releases onto internal systems. Provide methods for installing releases on client users."
// Ours, printed from the slots below, name: "Run the process for spreading a release to every machine and system that needs it"
// Ours, printed from the slots below, definition: "Run the process for spreading a release to every machine and system that needs it, so that spreading a release to every machine and system that needs it comes out the same way each time, whoever does the work. What starts it is stated by the software release record. What it takes in is stated by the software release record. The steps are stated by the change request record. The rules it is held to are stated by the deployment standards decision. What comes out is stated by the software release record. Whether it goes right is seen from the software release record. Who answers for it is stated by the configuration item record. It starts when an approved change's window opens. It reads the software release and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_7: Element = {
  id: "8.6.4.7", level: 4, parent: E8_6_4,
  pcf_id: 20855,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SoftwareRelease, words: "spreading a release to every machine and system that needs it" }, {
    start: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    uses: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    steps: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    rules: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    result: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    watched: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
