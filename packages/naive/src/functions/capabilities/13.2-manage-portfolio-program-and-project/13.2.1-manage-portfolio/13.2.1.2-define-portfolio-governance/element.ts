import { E13_2_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { Governance } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PortfolioGovernanceDecision, PortfolioStrategyDecision, PortfolioViewDocument, ProjectActivationDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 16403, name: "Define portfolio governance"
// APQC PCF 8.0, element 16403, definition: "Outlining the administration of business portfolio of the organization. Create and manage the rules and regulations regarding the business processes in order to identify, select, prioritize, and monitor portfolio components. Include a set of metrics to indicate the health and progress of the portfolio in the most vital area."
// Ours, printed from the slots below, name: "Define the governance of starting, paying for and stopping projects"
// Ours, printed from the slots below, definition: "Define the governance of starting, paying for and stopping projects, so that decisions about starting, paying for and stopping projects are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the portfolio governance decision and the project activation decision. Who holds each decision is stated by the decision rights record and the portfolio governance decision. Each decision is held to the portfolio strategy decision and the budget record. Whether the rules are kept is seen from the portfolio view record. A broken rule is answered by the portfolio governance decision. The governance itself changes only by the portfolio governance decision. It starts when the portfolio strategy decision is taken. It reads the portfolio strategy and budget records. It is held to the decision rights record. The founder performs it. It writes the metric, process and request records. It records the portfolio governance decision."
export const e13_2_1_2: Element = {
  id: "13.2.1.2", level: 4, parent: E13_2_1,
  pcf_id: 16403,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: PortfolioGovernanceDecision, words: "starting, paying for and stopping projects" }, {
    decisions: proposed([{ decision: PortfolioGovernanceDecision }, { decision: ProjectActivationDecision }], TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { decision: PortfolioGovernanceDecision }], TEMPLATE_DRAFT),
    rules: proposed([{ decision: PortfolioStrategyDecision }, { record: Budget }], TEMPLATE_DRAFT),
    watching: proposed({ record: PortfolioViewDocument }, TEMPLATE_DRAFT),
    remedy: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
    amendment: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: PortfolioGovernanceDecision, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: PortfolioStrategyDecision, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
