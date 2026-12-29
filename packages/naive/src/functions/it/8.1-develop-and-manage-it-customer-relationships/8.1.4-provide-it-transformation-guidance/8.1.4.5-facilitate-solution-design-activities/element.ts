import { E8_1_2_2, E8_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision, ItLandscape, ItLandscapeComputation } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20627, name: "Facilitate solution design activities"
// APQC PCF 8.0, element 20627, definition: "Providing a plan of action to provide solution to IT customers. The solution design should be based on the collection and analysis of IT customer requirements."
// Ours, printed from the slots below, name: "Work out the design of the answer to an IT need"
// Ours, printed from the slots below, definition: "Work out the design of the answer to an IT need, so that whoever makes the answer to an IT need knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the IT business case decision and it landscape, which activity 8.1.2.2 computes. How it behaves in use is stated by the IT business case decision. What it must stay within is stated by the constraints record and the architecture principle record. Why this was chosen is stated by the IT business case decision. That it works is shown by the requirement record. It is approved only by the decision rights record. It starts when the strategic initiative record is written. It reads the IT business case, requirement, it landscape, configuration item and strategic initiative records. It is held to the decision rights record. The IT agent performs it. It writes the decision record, request and ranking records. It records the IT business case decision."
export const e8_1_4_5: Element = {
  id: "8.1.4.5", level: 4, parent: E8_1_4,
  pcf_id: 20627,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ItBusinessCaseDecision, words: "the answer to an IT need" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed([{ decision: ItBusinessCaseDecision }, { computed: ItLandscapeComputation, from: E8_1_2_2 }], TEMPLATE_DRAFT),
    behaves: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Constraints }, { record: ArchitecturePrinciple }], TEMPLATE_DRAFT),
    why: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItBusinessCaseDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItBusinessCaseDecision, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
