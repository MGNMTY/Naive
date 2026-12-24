import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_2_2 } from "../../../../handles.ts";
import { Constraints } from "../../../../../../records/types/constraints.record.ts";
import { MoneySummary } from "../../../../../../records/types/money-summary.record.ts";
import { Role } from "../../../../../../records/types/role.record.ts";
import { Swot } from "../../../../../../records/types/swot.record.ts";
import { ValueProposition } from "../../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 13290, name: "Identify implications for key technology aspects"
// APQC PCF 8.0, element 13290, definition: "Determining key factors for technology ROI, benefits, architecture, etc."
// Ours, printed from the slots below, name: "Carry out the assessment of the technology each option would need"
// Ours, printed from the slots below, definition: "Carry out the assessment of the technology each option would need, so that whether the technology each option would need is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the constraints record. The evidence is stated by the money summary record. What was found is stated by the swot record. Who judges is stated by the role record. What is done about it is stated by the swot record. It starts when the value proposition record is written. It reads the value proposition, constraints and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the swot record."
export const e1_2_2_2_2: Element = {
  id: "1.2.2.2.2", level: 5, parent: E1_2_2_2,
  pcf_id: 13290,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "the technology each option would need" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
    found: proposed({ record: Swot }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: Swot }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Swot, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
