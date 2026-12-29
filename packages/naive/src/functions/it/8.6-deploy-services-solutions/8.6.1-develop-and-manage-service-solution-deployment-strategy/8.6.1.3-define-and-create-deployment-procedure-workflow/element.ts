import { E8_6_1, E8_6_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeploymentOutcomesComputation, DeploymentStandardsDecision, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";

// APQC PCF 8.0, element 20828, name: "Define and create deployment procedure workflow"
// APQC PCF 8.0, element 20828, definition: "Outlining processes, methods, and equipment for deployment of IT solutions. Manage core operations servers like subversion server, production server, and development server, to make the IT services and solutions available for internal/client use."
// Ours, printed from the slots below, name: "Write the process for taking an IT change from approval to use"
// Ours, printed from the slots below, definition: "Write the process for taking an IT change from approval to use, so that taking an IT change from approval to use comes out the same way each time, whoever does the work. What starts it is stated by the change request record. What it takes in is stated by the change request record and the software release record. The steps are stated by the deployment standards decision. The rules it is held to are stated by the policy record. What comes out is stated by the software release record. Whether it goes right is seen from deployment outcomes, which activity 8.6.1.6 computes. Who answers for it is stated by the process record. It starts when the policy record is written. It reads the process, policy, connection and configuration item records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the request record. It records the deployment standards decision."
export const e8_6_1_3: Element = {
  id: "8.6.1.3", level: 4, parent: E8_6_1,
  pcf_id: 20828,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: SoftwareRelease, words: "taking an IT change from approval to use" }, {
    start: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ChangeRequest }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    steps: proposed({ decision: DeploymentStandardsDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    watched: proposed({ computed: DeploymentOutcomesComputation, from: E8_6_1_6 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DeploymentStandardsDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to make the IT services and solutions available for internal / client use", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
