import { E8_2_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PromoteConceptDecision } from "../../../../shared/owed.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";

// APQC PCF 8.0, element 20700, name: "Establish selection criteria for research initiatives"
// APQC PCF 8.0, element 20700, definition: "Establishing the standard for selecting IT research initiatives to align with organizational criteria for implementing future technologies."
// Ours, printed from the slots below, name: "Set the policy on choosing which new technology to try"
// Ours, printed from the slots below, definition: "Set the policy on choosing which new technology to try, so that every case of choosing which new technology to try is decided the same way, without asking each time. The rules are stated by the promote concept decision. Whom and what they bind is stated by the project record and the bet record. The figures it fixes are stated by the promote concept decision. A departure from a rule is allowed only by the decision rights record. A broken rule is seen from the project record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no record gives a date to read the criteria again. It starts when the strategic intelligence on technology names a concept or a technology research review falls due. It reads the goal and constraints records. It is held to the decision rights record. The founder performs it. It writes the request record. It records the promote concept decision."
export const e8_2_7_1: Element = {
  id: "8.2.7.1", level: 4, parent: E8_2_7,
  pcf_id: 20700,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: PromoteConceptDecision, words: "choosing which new technology to try" }, {
    rules: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    binds: proposed([{ record: Project }, { record: Bet }], TEMPLATE_DRAFT),
    limits: proposed({ decision: PromoteConceptDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    breach: proposed({ record: Project }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record gives a date to read the criteria again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PromoteConceptDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to align with organizational criteria for implementing future technologies", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
