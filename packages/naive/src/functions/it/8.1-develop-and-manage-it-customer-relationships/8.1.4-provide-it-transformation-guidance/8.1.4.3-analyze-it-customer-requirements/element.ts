import { E8_1_2_2, E8_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision, ItLandscape, ItLandscapeComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ItCustomerNeed } from "../../../../../records/types/it-customer-need.record.ts";

// APQC PCF 8.0, element 20937, name: "Analyze IT customer requirements"
// APQC PCF 8.0, element 20937, definition: "Assessing identified IT gaps to plan for remediation efforts to allow outcomes to meet established performance levels."
// Ours, printed from the slots below, name: "Make the assessment of the fit between today's systems and what people ask of them"
// Ours, printed from the slots below, definition: "Make the assessment of the fit between today's systems and what people ask of them, so that whether the fit between today's systems and what people ask of them is good enough is known from evidence, and something is done about it. What is looked at is stated by it landscape, which activity 8.1.2.2 computes. It is held against the requirement record. The evidence is stated by the configuration item record and the connection record. What was found is stated by the IT business case decision. Who judges is stated by the decision rights record. What is done about it is stated by the IT business case decision. It starts when a requirement is raised or an opportunity is raised. It reads the requirement and it landscape records. It is held to the decision rights record. The IT agent performs it. It writes the it customer need record. It records the IT business case decision."
export const e8_1_4_3: Element = {
  id: "8.1.4.3", level: 4, parent: E8_1_4,
  pcf_id: 20937,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.54), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Requirement, words: "the fit between today's systems and what people ask of them" }, {
    of: proposed({ computed: ItLandscapeComputation, from: E8_1_2_2 }, TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItBusinessCaseDecision, type: "stored", place: "inside" }, { record: ItCustomerNeed, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet established performance levels", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
