import { E8_3_1_10 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../../../records/types/control-test.record.ts";
import { Control } from "../../../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../../../records/types/corrective-action.record.ts";
import { Risk } from "../../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 21696, name: "Integrate IT and OT risk management strategies"
// APQC PCF 8.0, element 21696, definition: "Ensure risk management processes are extended to cover OT systems and environments."
// Ours, printed from the slots below, name: "Extend the controls on the running of machines and equipment by computer"
// Ours, printed from the slots below, definition: "Extend the controls on the running of machines and equipment by computer, so that a mistake or a fraud in the running of machines and equipment by computer is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record and the control test record. What follows when it fails is stated by the corrective action record. It starts when the risk entry request is raised or the IT risk tolerance decision is taken. It reads the risk, configuration item and connection records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the control record."
export const e8_3_1_10_2: Element = {
  id: "8.3.1.10.2", level: 5, parent: E8_3_1_10,
  pcf_id: 21696,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("extend", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: ConfigurationItem, words: "the running of machines and equipment by computer" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Control }, { record: ControlTest }], TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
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
