import { E13_5_1, E13_5_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmItNeedsRequest, KmStrategyDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 11106, name: "Assess IT needs and engage IT function"
// APQC PCF 8.0, element 11106, definition: "Determining the IT needs for developing the knowledge management strategy, and collaborating with the IT function to implement the strategy. Assess requirements for technologies such as computer hardware, software, electronics, semiconductors, internet, and telecommunications equipment in order to effectively build and implement the strategy for knowledge management."
// Ours, printed from the slots below, name: "Work out each requirement of the systems that hold what the business knows"
// Ours, printed from the slots below, definition: "Work out each requirement of the systems that hold what the business knows, so that whoever makes the systems that hold what the business knows, and whoever checks it, mean the same thing by done. What must hold is stated by a KM IT needs request that activity 13.5.1.6 raises. Where it comes from is stated by the KM strategy decision. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because the request to IT carries no date. That it holds is shown by nothing, because nothing says how a new system is tested against what was asked for. It is changed or dropped only by the decision rights record. It starts when the KM strategy decision is taken. It reads the KM strategy record. It is held to the decision rights record. The capabilities agent performs it. It writes the project record. It raises a KM IT needs request."
export const e13_5_1_6: Element = {
  id: "13.5.1.6", level: 4, parent: E13_5_1,
  pcf_id: 11106,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Connection, words: "the systems that hold what the business knows" }, {
    must_hold: proposed({ request: KmItNeedsRequest, raised_by: E13_5_1_6 }, TEMPLATE_DRAFT),
    asked_by: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "the request to IT carries no date" }, TEMPLATE_DRAFT),
    check: proposed({ none: "nothing says how a new system is tested against what was asked for" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmItNeedsRequest, type: "stored", place: "inside" }, { record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmStrategyDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to implement the strategy", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
