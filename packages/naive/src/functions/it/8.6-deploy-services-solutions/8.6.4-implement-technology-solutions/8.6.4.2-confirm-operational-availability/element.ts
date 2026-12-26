import { E8_6_4, E8_7_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { SystemTest } from "../../../../../records/types/system-test.record.ts";

// APQC PCF 8.0, element 20850, name: "Confirm operational availability"
// APQC PCF 8.0, element 20850, definition: "Confirm if operational activities of IT services could be performed."
// Ours, printed from the slots below, name: "Make the assessment of the availability of the systems a release depends on"
// Ours, printed from the slots below, definition: "Make the assessment of the availability of the systems a release depends on, so that whether the availability of the systems a release depends on is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record and the connection record. It is held against the service record. The evidence is stated by operations health, which activity 8.7.6.1 computes. What was found is stated by the software release record. Who judges is stated by the team plan record. What is done about it is stated by the software release record. It starts when an approved change's window opens. It reads the configuration item and connection records. It is held to the decision rights record. The IT agent performs it. It writes the software release and system test records."
export const e8_6_4_2: Element = {
  id: "8.6.4.2", level: 4, parent: E8_6_4,
  pcf_id: 20850,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Connection, words: "the availability of the systems a release depends on" }, {
    of: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    against: proposed({ record: Service }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    found: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    by: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    next: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }, { record: SystemTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
