import { E8_6_4, E8_7_6_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20857, name: "Execute roll-back plan"
// APQC PCF 8.0, element 20857, definition: "Execution of plan to return to the previous operating state if the change/release impedes operational expectations."
// Ours, printed from the slots below, name: "Run the process for undoing a release that went wrong"
// Ours, printed from the slots below, definition: "Run the process for undoing a release that went wrong, so that undoing a release that went wrong comes out the same way each time, whoever does the work. What starts it is stated by the software release record. What it takes in is stated by the configuration item record. The steps are stated by the change request record and the software release record. The rules it is held to are stated by the decision rights record. What comes out is stated by the software release record. Whether it goes right is seen from the software release record and operations health, which activity 8.7.6.1 computes. Who answers for it is stated by the team plan record. It starts when an approved change's window opens. It reads the software release and change request records. It is held to the decision rights record. The IT agent performs it. It writes the software release record."
export const e8_6_4_9: Element = {
  id: "8.6.4.9", level: 4, parent: E8_6_4,
  pcf_id: 20857,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SoftwareRelease, words: "undoing a release that went wrong" }, {
    start: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    steps: proposed([{ record: ChangeRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    watched: proposed([{ record: SoftwareRelease }, { computed: OperationsHealthComputation, from: E8_7_6_1 }], TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
