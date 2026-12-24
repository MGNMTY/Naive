import { E8_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { ChangeAdoptionComputation, ItAgent } from "../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20861, name: "Support organizational changes"
// APQC PCF 8.0, element 20861, definition: "Creating a strategy for providing support for organizational changes. Providing support to users of IT services and solutions."
// Ours, printed from the slots below, name: "Support each change to the way a team works around new IT"
// Ours, printed from the slots below, definition: "Support each change to the way a team works around new IT, so that the way a team works around new IT is altered on purpose, and what depended on the old way still works. What is altered is stated by the process record and the team plan record. Why it is made is stated by the change request record. Whom and what it touches is stated by the team plan record. What could go wrong is stated by nothing, because a change request judges what could go wrong with the IT and not with how people work. How it is undone is stated by nothing, because a change request says how the IT is undone and not how the old way of working is brought back. It is approved only by the decision rights record. That it took hold is shown by change adoption, which activity 13.4.3.4 computes. It starts when a release is verified. It reads the change request and team plan records. The IT agent performs it."
export const e8_6_5_3: Element = {
  id: "8.6.5.3", level: 4, parent: E8_6_5,
  pcf_id: 20861,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ChangeTemplate, { of: TeamPlan, words: "the way a team works around new IT" }, {
    from_to: proposed([{ record: Process }, { record: TeamPlan }], TEMPLATE_DRAFT),
    reason: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    touches: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    risk: proposed({ none: "a change request judges what could go wrong with the IT and not with how people work" }, TEMPLATE_DRAFT),
    back: proposed({ none: "a change request says how the IT is undone and not how the old way of working is brought back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ChangeAdoptionComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the design says requests to Human capital for organizational changes, and the process lists only the training and communications requests"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
