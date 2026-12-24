import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_3, E2_3_3_4 } from "../../../handles.ts";
import { InitialRunMonitoring, InitialRunMonitoringComputation, PrepareDeliveryRequest, ProductsAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 10100, name: "Install and validate production/service delivery process"
// APQC PCF 8.0, element 10100, definition: "Finalizing production process or methodology. Install and initiate the production process to manufacture the new products, using the equipment and machinery already assembled. In the case of new services, implement delivery processes and methodologies. Validate processes for the accuracy of their operation and proper functioning."
// Ours, printed from the slots below, name: "Set up and prove the process for making and delivering a product that is about to launch"
// Ours, printed from the slots below, definition: "Set up and prove the process for making and delivering a product that is about to launch, so that making and delivering a product that is about to launch comes out the same way each time, whoever does the work. What starts it is stated by the version scope record. What it takes in is stated by the fixed asset record and the connection record. The steps are stated by the process record and a request to prepare delivery that activity 2.3.3.4 raises. The rules it is held to are stated by the process record. What comes out is stated by the software release record. Whether it goes right is seen from initial run monitoring, which activity 2.3.3.4 computes. Who answers for it is stated by the process record. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the version scope, process, fixed asset, connection, software release and bug records. It is held to the decision rights and venture phase records. The products agent performs it. It raises a request to prepare delivery. It computes initial run monitoring."
export const e2_3_3_4: Element = {
  id: "2.3.3.4", level: 4, parent: E2_3_3,
  pcf_id: 10100,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("set up and prove", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "making and delivering a product that is about to launch" }, {
    start: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    uses: proposed([{ record: FixedAsset }, { record: Connection }], TEMPLATE_DRAFT),
    steps: proposed([{ record: Process }, { request: PrepareDeliveryRequest, raised_by: E2_3_3_4 }], TEMPLATE_DRAFT),
    rules: proposed({ record: Process }, TEMPLATE_DRAFT),
    result: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    watched: proposed({ computed: InitialRunMonitoringComputation, from: E2_3_3_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PrepareDeliveryRequest, type: "stored", place: "inside" },
    { record: InitialRunMonitoring, type: "computed", place: "inside", by: InitialRunMonitoringComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: Process, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
