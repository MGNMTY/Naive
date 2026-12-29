import { E8_1_2_2, E8_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision, ItLandscape, ItLandscapeComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { SystemTest } from "../../../../../records/types/system-test.record.ts";
import { ResearchSynthesis } from "../../../../../records/types/research-synthesis.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20630, name: "Support business case"
// APQC PCF 8.0, element 20630, definition: "Supporting business case with supporting research, business analysis, and background information on IT transformation."
// Ours, printed from the slots below, name: "Gather the information about a change to IT that waits for a decision"
// Ours, printed from the slots below, definition: "Gather the information about a change to IT that waits for a decision, so that anyone who may see it can rely on what is on record about a change to IT that waits for a decision. What it says is stated by the IT business case decision. Where it comes from is stated by the requirement record, it landscape, which activity 8.1.2.2 computes, the budget record and the spend register record. What it is used for is stated by the IT business case decision. That it is right is shown by nothing, because no record says who checked the facts behind a business case. Who may see and change it is stated by the decision rights record. How long it is kept is stated by nothing, because no record says how long the facts behind a decided case are kept. It starts when the decision record record is written or the project record is written. It reads the IT business case, requirement, it landscape, budget, spend register, decision record, project, quote and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the system test, research synthesis and request records. It records the IT business case decision."
export const e8_1_4_8: Element = {
  id: "8.1.4.8", level: 4, parent: E8_1_4,
  pcf_id: 20630,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ItBusinessCaseDecision, words: "a change to IT that waits for a decision" }, {
    holds: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    source: proposed([{ record: Requirement }, { computed: ItLandscapeComputation, from: E8_1_2_2 }, { record: Budget }, { record: SpendRegister }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says who checked the facts behind a business case" }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the facts behind a decided case are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItBusinessCaseDecision, type: "stored", place: "inside" },
    { record: SystemTest, type: "stored", place: "inside" },
    { record: ResearchSynthesis, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItBusinessCaseDecision, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ItLandscape, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: Project, place: "inside" },
    { record: Quote, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
