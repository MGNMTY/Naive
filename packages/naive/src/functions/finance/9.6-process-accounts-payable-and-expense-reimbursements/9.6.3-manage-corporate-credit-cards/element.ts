import { BUSINESS } from "../../../../core/element-id.ts";
import { E9, E9_3_2, E9_3_4, E9_6 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CardPolicyControl, CardRequestDecision, FinanceAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { AccountReconciliation } from "../../../../records/types/account-reconciliation.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { ExpenseClaim } from "../../../../records/types/expense-claim.record.ts";
import { FinancialInstrument } from "../../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

const CardRequested = owed("card-requested", "trigger", "a request with no module yet", "a person asks for a card");
const CardStatementClosed = owed("card-statement-closed", "trigger", "a schedule with no module yet", "a card statement closes");

// APQC PCF 8.0, element 20929, name: "Manage corporate credit cards"
// APQC PCF 8.0, element 20929, definition: "Handling and authoring credit cards to business entities or for corporate purchases."
// Ours, printed from the slots below, name: "Run the program for company cards"
// Ours, printed from the slots below, definition: "Run the program for company cards, so that the separate work on company cards adds up to one lasting benefit. The benefit it serves is stated by the policy record. The work it holds together is stated by the process record. Who takes part is stated by the card request decision and the financial instrument record. The rules it runs by are stated by the policy record. The money it may use is stated by the spend register record. Whether the benefit comes is seen from the expense claim record. It is changed or ended only by the decision rights record. It starts when a person asks for a card or a card statement closes. It reads the people, connection, spend register, money account, financial instrument and policy records. It is held to the card policy, delegation and decision rights records. The finance agent performs it. It writes the financial instrument, money account, expense claim, policy, decision record and account reconciliation records."
export const e9_6_3: Element = {
  id: "9.6.3", level: 3, parent: E9_6,
  pcf_id: 20929,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: FinancialInstrument, words: "company cards" }, {
    benefit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    work: proposed({ record: Process }, TEMPLATE_DRAFT),
    members: proposed([{ decision: CardRequestDecision }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    cost: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    progress: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: FinancialInstrument, type: "stored", place: "inside" },
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: ExpenseClaim, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: AccountReconciliation, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Policy, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: CardPolicyControl, source: E9 },
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: CardRequested },
    { kind: "schedule", ref: CardStatementClosed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
