import { E13_4_2, E13_4_2_9 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BudgetTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BudgetVarianceComputation, CapabilitiesAgent, ChangeBudgetRequest, ChangePlan } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11159, name: "Identify budget/roles"
// APQC PCF 8.0, element 11159, definition: "Creating a plan of financial outlay for the newly defined roles. Determine the amount of capital the organization is willing to invest in effectuating these new roles, how would the roles be financed, and what would comprise the ROI from these flows. Coordinate personnel responsible for change management and the finance division."
// Ours, printed from the slots below, name: "Ask for the budget for a change and the new roles it brings"
// Ours, printed from the slots below, definition: "Ask for the budget for a change and the new roles it brings, so that what is spent on a change and the new roles it brings is decided before it is spent. What the money is for is stated by a request request that activity 13.4.2.9 raises and the change plan record. How much is stated by a request request that activity 13.4.2.9 raises. The period it covers is stated by the budget record. What has been spent is seen from budget variance, which activity 9.1.2.5 computes. What follows when it is overspent is stated by nothing, because no record says what follows when a change costs more than its budget. It is approved, and changed, only by the decision rights record. It starts when the organizational change record is written. It reads the organizational change, change plan, project and budget records. It is held to the decision rights record. The capabilities agent performs it. It writes the decision record, project and request records."
export const e13_4_2_9: Element = {
  id: "13.4.2.9", level: 4, parent: E13_4_2,
  pcf_id: 11159,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("ask for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BudgetTemplate, { of: ChangeBudgetRequest, words: "a change and the new roles it brings" }, {
    for: proposed([{ request: Request, raised_by: E13_4_2_9 }, { record: ChangePlan }], TEMPLATE_DRAFT),
    amount: proposed({ request: Request, raised_by: E13_4_2_9 }, TEMPLATE_DRAFT),
    period: proposed({ record: Budget }, TEMPLATE_DRAFT),
    spent: proposed({ computed: BudgetVarianceComputation }, TEMPLATE_DRAFT),
    over: proposed({ none: "no record says what follows when a change costs more than its budget" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to invest in effectuating these new roles", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
