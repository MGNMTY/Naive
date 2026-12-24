import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_2_2, E10_4_3 } from "../../../assets/handles.ts";
import { E13_2_1 } from "../../../capabilities/handles.ts";
import { E12_4_9 } from "../../../external-relationships/handles.ts";
import { E9_10_2, E9_10_3, E9_11_4, E9_7, E9_7_2, E9_7_4, E9_7_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { Governance } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CashTimingDecision, FinanceAgent, HedgeCurrencyDecision, IntakeFinished, SecurityRequirementsRequest } from "../../../shared/owed.ts";
import { E1_3_5 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { ControlTest } from "../../../../records/types/control-test.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";

const MoneyAccountAdded = owed("money-account-added", "trigger", "an event with no module yet", "a new money account is added");
const FinancialInstrumentAdded = owed("financial-instrument-added", "trigger", "an event with no module yet", "a new financial instrument is added");

// APQC PCF 8.0, element 10758, name: "Manage treasury policies and procedures"
// APQC PCF 8.0, element 10758, definition: "Managing rules and regulations for investments in trading in bonds, currencies, financial derivatives, etc. Establish policies and procedures for investments made. Optimize liquidity in treasury operations."
// Ours, printed from the slots below, name: "Manage the governance of cash, borrowing and investing"
// Ours, printed from the slots below, definition: "Manage the governance of cash, borrowing and investing, so that decisions about cash, borrowing and investing are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the timing of payments decision and the whether to hedge a currency decision. Who holds each decision is stated by the decision rights record and the delegation record. Each decision is held to the policy record. Whether the rules are kept is seen from the control test record. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished, a new money account is added or a new financial instrument is added. It reads the money account, financial instrument, risk, obligation and people records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy, control and control test records. It raises a request to set the security requirements on bank connections."
export const e9_7_1: Element = {
  id: "9.7.1", level: 3, parent: E9_7,
  pcf_id: 10758,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: MoneyAccount, words: "cash, borrowing and investing" }, {
    decisions: proposed([{ decision: CashTimingDecision }, { decision: HedgeCurrencyDecision }], TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    watching: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: ControlTest, type: "stored", place: "inside" },
    { record: SecurityRequirementsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: MoneyAccountAdded },
    { kind: "event", ref: FinancialInstrumentAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_7_2,"kind":"control"},{"to":E9_7_4,"kind":"control"},{"to":E9_7_5,"kind":"control"},{"to":E9_10_2,"kind":"control"},{"to":E9_10_3,"kind":"control"},{"to":E10_4_3,"kind":"control"},{"to":E9_11_4,"kind":"control"},{"to":E10_2_2,"kind":"control"},{"to":E13_2_1,"kind":"control"},{"to":E12_4_9,"kind":"control"},{"to":E1_3_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
