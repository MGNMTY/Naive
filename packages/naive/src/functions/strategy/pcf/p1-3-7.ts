// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3, E1_3_4_3 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InitiativePerformanceComputation = owed("initiative-performance", "computation", "a computation with no module yet");
const KeepChangeOrStopDecision = owed("keep-change-or-stop", "decision", "a decision kind with no module yet", "keep, change or stop");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InitiativeReviewDecidedChange = owed("initiative-review-decided-change", "trigger", "an event with no module yet", "a review of an initiative decides change");

// APQC PCF 8.0, element 21423, name: "Refine strategic initiatives and project plans as needed"
// APQC PCF 8.0, element 21423, definition: "Performing required updates to strategic initiatives based upon changes in the marketplace or performance."
// Ours, printed from the slots below, name: "Make each change to a strategic project and its plan"
// Ours, printed from the slots below, definition: "Make each change to a strategic project and its plan, so that a strategic project and its plan is altered on purpose, and what depended on the old way still works. What is altered is stated by the strategic initiative record. Why it is made is stated by the keep, change or stop decision and the bet record. Whom and what it touches is stated by the strategic initiative record. What could go wrong is stated by the bet record. How it is undone is stated by nothing, because no record says how a changed project goes back to its old plan. It is approved only by the decision rights record. That it took hold is shown by initiative performance, which activity 1.3.4.3 computes. It starts when a review of an initiative decides change. It reads the strategic initiative and bet records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_7: Element = {
  id: "1.3.7", level: 3, parent: E1_3,
  pcf_id: 21423,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: StrategicInitiative, words: "a strategic project and its plan" }, {
    from_to: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    reason: proposed([{ decision: KeepChangeOrStopDecision }, { record: Bet }], TEMPLATE_DRAFT),
    touches: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    risk: proposed({ record: Bet }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a changed project goes back to its old plan" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: InitiativePerformanceComputation, from: E1_3_4_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Bet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: InitiativeReviewDecidedChange }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
