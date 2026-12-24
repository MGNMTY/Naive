import { E13_8_10 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { StakeholderProfile, StrategyAgent } from "../../../shared/owed.ts";
import { E1_3, E1_3_3 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Role } from "../../../../records/types/role.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";

const CandidateInitiativeAdded = owed("candidate-initiative-added", "trigger", "an event with no module yet", "a candidate initiative is added");

// APQC PCF 8.0, element 10058, name: "Evaluate strategic initiatives"
// APQC PCF 8.0, element 10058, definition: "Examining projects of strategic significance that lie outside the purview of the organization's routine operations. Closely analyze strategic initiatives for their applicability and feasibility, given the organization's vision."
// Ours, printed from the slots below, name: "Carry out the assessment of each proposed strategic project"
// Ours, printed from the slots below, definition: "Carry out the assessment of each proposed strategic project, so that whether each proposed strategic project is good enough is known from evidence, and something is done about it. What is looked at is stated by the strategic initiative record. It is held against the goal record and the stakeholder profile record. The evidence is stated by the money summary record, the budget record and the validation pricing record. What was found is stated by the strategic initiative record. Who judges is stated by the role record. What is done about it is stated by the strategic initiative record. It starts when a candidate initiative is added. It reads the stakeholder profile, money summary, budget and validation pricing records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_2: Element = {
  id: "1.3.2", level: 3, parent: E1_3,
  pcf_id: 10058,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: StrategicInitiative, words: "each proposed strategic project" }, {
    of: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: MoneySummary }, { record: Budget }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    found: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Budget, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CandidateInitiativeAdded }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
