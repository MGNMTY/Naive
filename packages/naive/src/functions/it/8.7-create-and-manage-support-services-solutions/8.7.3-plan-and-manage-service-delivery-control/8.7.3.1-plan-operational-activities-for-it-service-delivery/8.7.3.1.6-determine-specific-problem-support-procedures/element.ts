import { E8_7_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent, OperationsPlanDecision } from "../../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { Incident } from "../../../../../../records/types/incident.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { ServiceLevel } from "../../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20887, name: "Determine specific problem support procedures"
// APQC PCF 8.0, element 20887, definition: "Determining process and procedure to provide support for specific IT service problems."
// Ours, printed from the slots below, name: "Write the process for fixing one known kind of IT problem"
// Ours, printed from the slots below, definition: "Write the process for fixing one known kind of IT problem, so that fixing one known kind of IT problem comes out the same way each time, whoever does the work. What starts it is stated by the incident record. What it takes in is stated by the service record and the configuration item record. The steps are stated by the operations plan decision and the process record. The rules it is held to are stated by the it service level record. What comes out is stated by the incident record. Whether it goes right is seen from the incident record. Who answers for it is stated by the service record. It starts when a service becomes active. It reads the service and process records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_6: Element = {
  id: "8.7.3.1.6", level: 5, parent: E8_7_3_1,
  pcf_id: 20887,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Incident, words: "fixing one known kind of IT problem" }, {
    start: proposed({ record: Incident }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Service }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    steps: proposed([{ decision: OperationsPlanDecision }, { record: Process }], TEMPLATE_DRAFT),
    rules: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    result: proposed({ record: Incident }, TEMPLATE_DRAFT),
    watched: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to provide support for specific IT service problems", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
