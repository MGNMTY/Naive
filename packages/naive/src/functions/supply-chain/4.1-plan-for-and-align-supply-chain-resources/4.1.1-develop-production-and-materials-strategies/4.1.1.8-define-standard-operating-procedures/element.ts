import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ProcedureRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_1, E4_1_1_8 } from "../../../handles.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProductionStrategy } from "../../../../../records/types/production-strategy.record.ts";

// APQC PCF 8.0, element 19551, name: "Define standard operating procedures"
// APQC PCF 8.0, element 19551, definition: "Establishing or prescribing methods to be followed routinely for the performance of designated operations or in designated situations. This may include step-by- step instructions to help workers carry out complex routine operations. The goal is to improve efficiency, quality, and uniformity of performance, while reducing miscommunication, failure, or rework."
// Ours, printed from the slots below, name: "Define the process for each routine job in making products"
// Ours, printed from the slots below, definition: "Define the process for each routine job in making products, so that each routine job in making products comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by a procedure request that activity 4.1.1.8 raises and the process record. The rules it is held to are stated by the process record. What comes out is stated by the process record. Whether it goes right is seen from the process record. Who answers for it is stated by the process record. It starts when the production strategy record is written. It reads the production strategy record. It is held to the function switch, decision rights and Supply chain's own approved policies records. The supply chain agent performs it. It raises a procedure request."
export const e4_1_1_8: Element = {
  id: "4.1.1.8", level: 4, parent: E4_1_1,
  pcf_id: 19551,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Process, words: "each routine job in making products" }, {
    start: proposed({ record: Process }, TEMPLATE_DRAFT),
    uses: proposed({ record: Process }, TEMPLATE_DRAFT),
    steps: proposed([{ request: ProcedureRequest, raised_by: E4_1_1_8 }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed({ record: Process }, TEMPLATE_DRAFT),
    result: proposed({ record: Process }, TEMPLATE_DRAFT),
    watched: proposed({ record: Process }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcedureRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ProductionStrategy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
